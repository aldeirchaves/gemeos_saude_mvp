"""Exercise lifecycle scripts against a fake Docker; never contact a daemon."""
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
if os.name == "nt":
    git_shell = Path(os.environ.get("ProgramFiles", "C:/Program Files")) / "Git/bin/bash.exe"
    SHELL = str(git_shell) if git_shell.is_file() else None
else:
    SHELL = shutil.which("sh")
BACKENDS = (["windows"] if os.name == "nt" else []) + (["posix"] if SHELL else [])

FAKE_DOCKER = '''import json, os, sys
from pathlib import Path
args = sys.argv[1:]
with Path(os.environ["TEST_DOCKER_LOG"]).open("a") as log:
    log.write(json.dumps(args) + "\\n")
if os.environ.get("TEST_DOCKER_FAIL") in args:
    sys.exit(17)
if "config" in args and "json" in args:
    print(json.dumps({"services": {"web": {"ports": [{"published": os.environ["TEST_DOCKER_PORT"]}]}}}))
if "config" in args and "--environment" in args:
    print("WEB_PORT=" + os.environ["TEST_DOCKER_PORT"])
sys.exit(0)
'''


class DockerScriptsTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="gemeos scripts ")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        shutil.copytree(ROOT / "scripts", self.root / "scripts")
        self.config = self.root / "infra/docker"
        self.config.mkdir(parents=True)
        shutil.copyfile(ROOT / "infra/docker/.env.example", self.config / ".env.example")
        shutil.copyfile(ROOT / "infra/docker/compose.yml", self.config / "compose.yml")
        shutil.copyfile(ROOT / "infra/docker/compose.dev.yml", self.config / "compose.dev.yml")
        self.bin = self.root / "fake-bin"
        self.bin.mkdir()
        fake = self.bin / "fake_docker.py"
        fake.write_text(FAKE_DOCKER, encoding="utf-8")
        (self.bin / "docker.cmd").write_text(
            f'@"{sys.executable}" "%~dp0fake_docker.py" %*\n@exit /b %errorlevel%\n',
            encoding="utf-8",
        )
        shell_stub = self.bin / "docker"
        shell_stub.write_text(
            f'#!/bin/sh\nexec "{Path(sys.executable).as_posix()}" "{fake.as_posix()}" "$@"\n',
            encoding="utf-8",
        )
        shell_stub.chmod(0o755)
        self.log = self.root / "calls.jsonl"
        self.env = os.environ.copy()
        self.env["PATH"] = str(self.bin) + os.pathsep + self.env["PATH"]
        self.env["TEST_DOCKER_LOG"] = str(self.log)
        self.env.pop("TEST_DOCKER_FAIL", None)
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            self.env["TEST_DOCKER_PORT"] = str(probe.getsockname()[1])

    def run_script(self, backend, action):
        scripts = self.root / "scripts"
        if backend == "windows":
            script = scripts / ({"up": "subir.bat", "down": "descer.bat"}.get(action, "docker.bat"))
            command = [os.environ.get("COMSPEC", "cmd.exe"), "/d", "/c", str(script)]
        else:
            script = scripts / ({"up": "subir.sh", "down": "descer.sh"}.get(action, "docker.sh"))
            command = [SHELL, script.as_posix()]
        if action not in ("up", "down"):
            command.append(action)
        return subprocess.run(command, cwd=self.root.parent, env=self.env,
                              capture_output=True, text=True, errors="replace", timeout=20)

    def calls(self):
        return [json.loads(line) for line in self.log.read_text().splitlines()] if self.log.exists() else []

    def reset(self):
        (self.config / ".env").unlink(missing_ok=True)
        self.log.unlink(missing_ok=True)
        self.env.pop("TEST_DOCKER_FAIL", None)

    def test_first_up_creates_secret_and_waits_then_down_preserves_data(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                result = self.run_script(backend, "up")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                content = (self.config / ".env").read_text()
                password = next(line.split("=", 1)[1] for line in content.splitlines()
                                if line.startswith("POSTGRES_PASSWORD="))
                self.assertRegex(password, r"^[a-f0-9]{48}$")
                self.assertNotIn(password, result.stdout + result.stderr)
                up = next(call for call in self.calls() if "up" in call)
                self.assertIn("--wait", up)
                self.assertIn("--build", up)
                self.assertTrue(any(Path(part).is_file() and Path(part).samefile(self.config / "compose.yml")
                                    for part in up if part.endswith("compose.yml")))
                before = (self.config / ".env").read_bytes()
                down = self.run_script(backend, "down")
                self.assertEqual(down.returncode, 0, down.stdout + down.stderr)
                self.assertEqual((self.config / ".env").read_bytes(), before)
                self.assertTrue(any(call[-1] == "down" for call in self.calls()))
                self.assertFalse(any("-v" in call or "--volumes" in call for call in self.calls()))

    def test_existing_configuration_is_preserved(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                content = (self.config / ".env.example").read_bytes()
                (self.config / ".env").write_bytes(content)
                result = self.run_script(backend, "up")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                self.assertEqual((self.config / ".env").read_bytes(), content)

    def test_up_failure_is_propagated_without_success_message(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                self.env["TEST_DOCKER_FAIL"] = "up"
                result = self.run_script(backend, "up")
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn("Ambiente pronto", result.stdout)

    def test_invalid_config_prevents_up(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                self.env["TEST_DOCKER_FAIL"] = "config"
                result = self.run_script(backend, "up")
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(any("up" in call for call in self.calls()))

    def test_down_without_configuration_does_not_create_it(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                result = self.run_script(backend, "down")
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse((self.config / ".env").exists())
                self.assertFalse(any("down" in call for call in self.calls()))

    def test_auxiliary_actions(self):
        for backend in BACKENDS:
            for action, expected in (("status", "ps"), ("logs", "logs"),
                                     ("config", "config"), ("migrate", "run")):
                with self.subTest(backend=backend, action=action):
                    self.reset()
                    shutil.copyfile(self.config / ".env.example", self.config / ".env")
                    result = self.run_script(backend, action)
                    self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                    self.assertIn(expected, self.calls()[-1])

    def test_dev_adds_override_and_preserves_existing_env(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                result = self.run_script(backend, "dev")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                up = next(call for call in self.calls() if "up" in call)
                self.assertTrue(any(part.endswith("compose.dev.yml") for part in up))
                self.assertIn("--wait", up)

    def test_doctor_is_read_only_without_env(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                result = self.run_script(backend, "doctor")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                self.assertFalse((self.config / ".env").exists())
                self.assertFalse(any("up" in call or "down" in call for call in self.calls()))

    def test_unavailable_daemon_blocks_start(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.reset()
                self.env["TEST_DOCKER_FAIL"] = "info"
                result = self.run_script(backend, "up")
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(any("up" in call for call in self.calls()))

    def test_doctor_reports_occupied_port(self):
        for backend in BACKENDS:
            if backend == "posix" and os.name == "nt":
                continue  # Git Bash não oferece /proc/net/tcp; exercitado no Linux CI.
            with self.subTest(backend=backend), socket.socket() as listener:
                self.reset()
                listener.bind(("127.0.0.1", 0))
                listener.listen()
                self.env["TEST_DOCKER_PORT"] = str(listener.getsockname()[1])
                result = self.run_script(backend, "doctor")
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("ocupada", result.stdout + result.stderr)


if not BACKENDS:
    DockerScriptsTest = unittest.skip("No supported shell available")(DockerScriptsTest)

if __name__ == "__main__":
    unittest.main()

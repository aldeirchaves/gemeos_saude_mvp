"""Verificações locais sem instalar pacotes, iniciar Docker ou acessar rede."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]


def check_docs():
    files = list((ROOT / "docs").rglob("*.md")) + list((ROOT / "ia").rglob("*.md"))
    files += [ROOT / name for name in ("README.md", "AGENTS.md", "CLAUDE.md")]
    errors, count = [], 0
    for path in files:
        body = path.read_text(encoding="utf-8")
        if "\ufffd" in body:
            errors.append(f"{path.relative_to(ROOT)}: texto invalido")
        body = re.sub(r"```.*?```", "", body, flags=re.S)
        for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)", body):
            target = target.strip().split("#", 1)[0]
            if not target or re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", target):
                continue
            count += 1
            if not (path.parent / unquote(target)).exists():
                errors.append(f"{path.relative_to(ROOT)}: link ausente {target}")
    for skill in (ROOT / "ia/skills").glob("*/SKILL.md"):
        body = skill.read_text(encoding="utf-8")
        front = re.match(r"^---\n(.*?)\n---\n", body, flags=re.S)
        if not front:
            errors.append(f"{skill.parent.name}: metadados ausentes")
            continue
        values = {}
        try:
            for line in front[1].splitlines():
                key, value = line.split(":", 1)
                value = value.strip()
                values[key] = json.loads(value) if value.startswith('"') else value
            if values.get("name") != skill.parent.name or not values.get("description"):
                errors.append(f"{skill.parent.name}: nome ou descricao invalidos")
        except (ValueError, json.JSONDecodeError):
            errors.append(f"{skill.parent.name}: formato de metadados invalido")
    for error in errors:
        print(error, file=sys.stderr)
    print(f"Documentacao: {len(files)} arquivos, {count} links locais, {len(errors)} erros.")
    return 1 if errors else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("area", nargs="?", choices=("docs", "scripts", "all"), default="all")
    args = parser.parse_args()
    result = check_docs() if args.area in ("docs", "all") else 0
    if args.area in ("scripts", "all"):
        tests = subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests/scripts", "-v"], cwd=ROOT)
        result = max(result, tests.returncode)
    return result


if __name__ == "__main__":
    sys.exit(main())

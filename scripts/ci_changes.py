"""Seleciona áreas por caminho; comunica resultados sem executar conteúdo do PR."""
import json
import os
from pathlib import Path
import subprocess
import sys

AREAS = ("web", "api", "infra", "db")


def areas_for_paths(paths):
    result = dict.fromkeys(AREAS, False)
    for path in paths:
        if path.startswith((".github/", "scripts/")) or path in (".gitattributes", ".gitignore"):
            return dict.fromkeys(AREAS, True)
        if path.startswith(("apps/web/", "src/")) or path in ("package.json", "bun.lock", "vite.config.ts", "Dockerfile"):
            result["web"] = True
        if path.startswith("apps/api/"):
            result["api"] = True
        if path.startswith(("infra/", "tests/scripts/")) or path == "docker-compose.yml":
            result["infra"] = True
        if path.startswith("db/"):
            result.update(db=True, api=True, infra=True)
    return result


def validate_results(needs):
    errors = []
    for name in ("changes", "docs"):
        if needs.get(name, {}).get("result") != "success":
            errors.append(f"{name}: verificacao obrigatoria nao passou")
    selected = needs.get("changes", {}).get("outputs", {})
    for name in AREAS:
        state = needs.get(name, {}).get("result")
        expected = selected.get(name) == "true"
        if state not in ("success", "skipped") or (expected and state != "success"):
            errors.append(f"{name}: resultado inesperado {state}")
    return errors


def main():
    if "--check" in sys.argv:
        errors = validate_results(json.loads(os.environ["NEEDS_JSON"]))
        for error in errors:
            print(error, file=sys.stderr)
        print("Pode integrar: verificacoes concluidas." if not errors else "Integracao bloqueada por falha de verificacao.")
        return int(bool(errors))
    base, head = os.environ.get("BASE_SHA", ""), os.environ.get("HEAD_SHA", "HEAD")
    if not base or set(base) == {"0"}:
        selected = dict.fromkeys(AREAS, True)
    else:
        paths = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", base, head], text=True).splitlines()
        selected = areas_for_paths(paths)
    output = "".join(f"{key}={str(value).lower()}\n" for key, value in selected.items())
    if os.environ.get("GITHUB_OUTPUT"):
        with Path(os.environ["GITHUB_OUTPUT"]).open("a", encoding="utf-8") as stream:
            stream.write(output)
    print(output, end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())

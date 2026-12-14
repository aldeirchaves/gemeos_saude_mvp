import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("ci_changes", Path(__file__).resolve().parents[2] / "scripts/ci_changes.py")
ci = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ci)


class ChangesTest(unittest.TestCase):
    def test_docs_do_not_trigger_application_builds(self):
        self.assertFalse(any(ci.areas_for_paths(["docs/README.md", "ia/skills/example/SKILL.md"]).values()))

    def test_module_changes_are_isolated(self):
        self.assertEqual(ci.areas_for_paths(["apps/web/src/routes/index.tsx"]),
                         {"web": True, "api": False, "infra": False, "db": False})

    def test_database_triggers_consumers_and_migration_check(self):
        result = ci.areas_for_paths(["db/migrations/V002__example.sql"])
        self.assertTrue(result["db"] and result["api"] and result["infra"])

    def test_workflow_changes_trigger_all_checks(self):
        self.assertTrue(all(ci.areas_for_paths([".github/workflows/ci.yml"]).values()))

    def test_gate_rejects_failure_cancel_or_unexpected_skip(self):
        for state in ("failure", "cancelled", "skipped"):
            needs = {key: {"result": "success"} for key in ("changes", "docs", *ci.AREAS)}
            needs["changes"]["outputs"] = {"api": "true"}
            needs["api"]["result"] = state
            self.assertTrue(ci.validate_results(needs))

    def test_gate_accepts_skipped_unaffected_area(self):
        needs = {key: {"result": "success"} for key in ("changes", "docs", *ci.AREAS)}
        needs["changes"]["outputs"] = {"web": "false"}
        needs["web"]["result"] = "skipped"
        self.assertFalse(ci.validate_results(needs))

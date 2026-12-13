# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Exercise the platform packager on disposable copies without Nextcloud."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]


def digest(data):
    return hashlib.sha256(data).hexdigest()


class PackagerTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "platform"
        self.output = Path(temp.name) / "packages"
        self.output.mkdir()
        self.manifest = self.root / "SHA256SUMS.json"
        files = json.loads((ROOT / "SHA256SUMS.json").read_bytes())
        for name in [*files, "SHA256SUMS.json"]:
            dest = self.root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, dest)
        self.version = ET.parse(self.root / "app/appinfo/info.xml").findtext("version").strip()

    def build(self, output=None, failure=None):
        proc = subprocess.run(
            [sys.executable, "-I", str(self.root / "tools/package.py"), str(output or self.output)],
            capture_output=True, text=True, timeout=30,
        )
        if failure is not None:
            self.assertNotEqual(proc.returncode, 0)
            self.assertIn(failure, proc.stderr)
            return
        self.assertEqual(proc.returncode, 0, proc.stderr)
        return json.loads(proc.stdout)

    def revise(self, name, data):
        (self.root / name).write_bytes(data)
        files = json.loads(self.manifest.read_bytes())
        files[name] = digest(data)
        self.manifest.write_text(json.dumps(files, sort_keys=True), encoding="utf-8")

    def test_repeatable_archives_have_distinct_names_and_unchanged_contents(self):
        for kind in ("source", "app"):
            (self.output / f"novaspace-platform-{kind}-{self.version}.tar.gz").write_bytes(b"published")
        result = self.build()
        other = self.build(self.output / "second")
        self.assertEqual(len(result["archives"]), 2)
        sha = digest(self.manifest.read_bytes())
        self.assertEqual(result["appVersion"], self.version)
        self.assertEqual(result["manifestSha256"], sha)
        self.assertEqual(result["buildId"], f"{self.version}-dev.{sha[:12]}")
        files = list(json.loads(self.manifest.read_bytes())) + ["SHA256SUMS.json"]
        for kind, prefix in (("app", "novaspace_platform"), ("source", "novaspace-platform-source")):
            name = f"novaspace-platform-{kind}-{result['buildId']}.tar.gz"
            path = self.output / name
            self.assertIn(str(path), [item["path"] for item in result["archives"]])
            self.assertEqual(path.read_bytes(), (self.output / "second" / name).read_bytes())
            self.assertIn(digest(path.read_bytes()), [item["sha256"] for item in other["archives"]])
            old = self.output / f"novaspace-platform-{kind}-{self.version}.tar.gz"
            self.assertEqual(old.read_bytes(), b"published")
            wanted = {}
            for file in files:
                if kind == "app" and not file.startswith("app/"):
                    continue
                dest = file[4:] if kind == "app" else file
                wanted[prefix + "/" + dest] = (self.root / file).read_bytes()
            with tarfile.open(path, "r:gz") as archive:
                self.assertEqual(sorted(archive.getnames()), sorted(wanted))
                for member, data in wanted.items():
                    self.assertEqual(archive.extractfile(member).read(), data)

    def test_input_change_produces_a_new_pair(self):
        result = self.build()
        self.revise("INSTALL.md", b"fixture\n")
        later = self.build()
        self.assertNotEqual(result["buildId"], later["buildId"])
        self.assertEqual(len(list(self.output.glob("*.tar.gz"))), 4)

    def test_either_existing_archive_blocks_both_outputs(self):
        baseline = self.build(self.output / "reference")
        for entry in baseline["archives"]:
            with self.subTest(path=entry["path"]):
                path = self.output / Path(entry["path"]).name
                path.write_bytes(b"keep")
                self.build(failure="Output already exists")
                self.assertEqual(path.read_bytes(), b"keep")
                self.assertEqual(list(self.output.glob("*.tar.gz")), [path])
                path.unlink()

    def test_unverified_change_stops_packaging(self):
        (self.root / "INSTALL.md").write_bytes(b"changed")
        self.build(failure="Source hash mismatch")
        self.assertEqual(list(self.output.iterdir()), [])

    def test_version_comes_from_app_metadata(self):
        self.revise("app/appinfo/info.xml", b"<info><version>8.7.6</version></info>")
        self.assertTrue(self.build()["buildId"].startswith("8.7.6-dev."))
        self.revise("app/appinfo/info.xml", b"<info><version>invalid</version></info>")
        self.build(failure="Expected a three-part numeric version")


if __name__ == "__main__":
    unittest.main()

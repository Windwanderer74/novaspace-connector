# SPDX-FileCopyrightText: 2026 Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Recreate the source ZIPs listed in Windows Beta 4, without executing upstream code."""

import argparse
import concurrent.futures
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
HOSTS = {"apt.postgresql.org", "deb.debian.org", "github.com", "codeload.github.com",
         "www.php.net", "nodejs.org", "go.dev", "proxy.golang.org"}


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def member(name):
    require(name == Path(name).name and name not in ("", ".", ".."), "invalid component name")
    path = ROOT / name
    require(not path.is_symlink() and path.is_file(), name)
    return path


def sources(url):
    u = urlsplit(url)
    require(u.scheme == "https" and u.netloc in HOSTS and not u.query and not u.fragment, url)
    yield url
    if u.netloc == "deb.debian.org" and u.path.startswith("/debian/"):
        yield "https://ftp.debian.org" + u.path
        yield "https://snapshot.debian.org/archive/debian/20261224T000000Z/" + u.path[8:]
    if u.netloc == "apt.postgresql.org":
        yield "https://apt-archive.postgresql.org" + u.path


def obtain(item, directory, original):
    def matches(path):
        return path.stat().st_size == item["size"] and sha(path) == item["sha256"]
    if "local" in item:
        path = member(item["local"])
        require(matches(path), item["name"])
        return path
    path = directory / str(item["offset"])
    if original:
        with original.open("rb") as inp, path.open("xb") as out:
            inp.seek(item["offset"])
            remaining = item["size"]
            while remaining:
                data = inp.read(min(remaining, 1024 * 1024))
                require(data, "short input")
                out.write(data)
                remaining -= len(data)
        require(matches(path), item["name"])
        return path
    for url in sources(item["url"]):
        for attempt in range(2):
            run = subprocess.run(["curl", "-q", "-fsSL", "--proto", "=https",
                                  "--proto-redir", "=https", "--max-redirs", "6",
                                  "--connect-timeout", "18", "--max-time", "180",
                                  "--max-filesize", str(item["size"]), "-o", str(path),
                                  "--", url], capture_output=True)
            if run.returncode == 0 and matches(path):
                return path
            path.unlink(missing_ok=True)
            if b"404" in run.stderr:
                break
            if attempt == 0:
                time.sleep(2)
    raise ValueError("unavailable or changed: " + item["name"])


def rebuild(name, spec, out, original=None):
    records = member(spec["records"]["name"])
    require(sha(records) == spec["records"]["sha256"], records.name)
    out.mkdir(parents=True, exist_ok=True)
    target = out / name
    if target.exists():
        require(sha(target) == spec["sha256"], "unexpected existing file")
        return
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        tmp = Path(tmp)
        sections = spec["sources"]
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            jobs = [pool.submit(obtain, part, tmp, original) for part in sections]
            failures = [str(job.exception()) for job in jobs if job.exception()]
            require(not failures, "\n".join(failures))
        new = tmp / name
        with new.open("xb") as dst, records.open("rb") as stream:
            for part, job in zip(sections, jobs, strict=True):
                count = part["offset"] - dst.tell()
                require(0 <= count <= records.stat().st_size, "invalid position")
                dst.write(stream.read(count))
                require(dst.tell() == part["offset"], "missing ZIP records")
                with job.result().open("rb") as src:
                    shutil.copyfileobj(src, dst, 1 << 20)
            shutil.copyfileobj(stream, dst)
        require(new.stat().st_size == spec["size"] and sha(new) == spec["sha256"], name)
        new.rename(target)
    print(spec["sha256"], name, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("name")
    parser.add_argument("destination", type=Path)
    parser.add_argument("--original", type=Path, help="use a local copy for offline comparison")
    args = parser.parse_args()
    packages = json.loads(member("manifest.json").read_bytes())
    require(args.name in packages and args.name == Path(args.name).name, "unknown package")
    rebuild(args.name, packages[args.name], args.destination, args.original)

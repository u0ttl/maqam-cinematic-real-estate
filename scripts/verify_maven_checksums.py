#!/usr/bin/env python3
"""Verify native-android/gradle/verification-metadata.xml artifacts against official Maven/Google checksums."""
import concurrent.futures
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

XML_PATH = Path("native-android/gradle/verification-metadata.xml")
CACHE_ROOT = Path.home() / ".gradle/caches/modules-2/files-2.1"
OUT_JSON = Path("reports/v5_maven_verification.json")

REPOS = [
    ("google", "https://dl.google.com/dl/android/maven2/"),
    ("maven-central", "https://repo.maven.apache.org/maven2/"),
    ("gradle-plugins", "https://plugins.gradle.org/m2/"),
]

NS = {"v": "https://schema.gradle.org/dependency-verification"}


def sha1_of(path: Path) -> str:
    h = hashlib.sha1()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def fetch_text(url: str, timeout: float = 8.0) -> str | None:
    req = urllib.request.Request(url, headers={"User-Agent": "MAQAM-Verifier/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            if r.status == 200:
                return r.read().decode("ascii", errors="ignore").strip().split()[0].lower()
    except Exception:
        return None
    return None


def find_cached(group: str, name: str, version: str, art_name: str) -> Path | None:
    base = CACHE_ROOT / group / name / version
    if not base.exists():
        return None
    for p in base.rglob(art_name):
        if p.is_file():
            return p
    return None


def verify_one(item: tuple[str, str, str, str, str]) -> dict:
    group, name, version, art_name, expected_sha256 = item
    local_file = find_cached(group, name, version, art_name)
    if local_file is None:
        return {"id": f"{group}:{name}:{version}/{art_name}", "status": "not_in_cache"}

    local_sha256 = sha256_of(local_file)
    if expected_sha256 and local_sha256 != expected_sha256:
        return {
            "id": f"{group}:{name}:{version}/{art_name}",
            "status": "local_xml_mismatch",
            "local_sha256": local_sha256,
            "xml_sha256": expected_sha256,
        }

    local_sha1 = sha1_of(local_file)
    ext = local_file.suffix
    candidates = [art_name]
    std_name = f"{name}-{version}{ext}"
    if std_name not in candidates:
        candidates.append(std_name)
    # Prefer Google repo for androidx/com.google.android/com.android
    ordered_repos = REPOS if any(group.startswith(p) for p in ("androidx", "com.android", "com.google.android")) else [REPOS[1], REPOS[0], REPOS[2]]

    for repo_name, base_url in ordered_repos:
        for cand in candidates:
            rel = f"{group.replace('.', '/')}/{name}/{version}/{cand}"
            remote_sha1 = fetch_text(base_url + rel + ".sha1")
            if remote_sha1 and len(remote_sha1) == 40:
                if remote_sha1 == local_sha1:
                    return {"id": f"{group}:{name}:{version}/{art_name}", "status": "verified", "repo": repo_name, "remote_name": cand, "sha1": local_sha1}
                return {
                    "id": f"{group}:{name}:{version}/{art_name}",
                    "status": "mismatch",
                    "repo": repo_name,
                    "local_sha1": local_sha1,
                    "remote_sha1": remote_sha1,
                }
    return {"id": f"{group}:{name}:{version}/{art_name}", "status": "unreachable_official", "sha1": local_sha1}


def main():
    if not XML_PATH.exists():
        print(f"Missing {XML_PATH}", file=sys.stderr)
        sys.exit(2)

    tree = ET.parse(XML_PATH)
    root = tree.getroot()
    items = []
    for comp in root.findall(".//v:component", NS):
        g = comp.attrib["group"]
        n = comp.attrib["name"]
        v = comp.attrib["version"]
        for art in comp.findall("v:artifact", NS):
            aname = art.attrib["name"]
            if not (aname.endswith(".jar") or aname.endswith(".aar") or aname.endswith(".pom")):
                continue
            sha_el = art.find("v:sha256", NS)
            sha_val = sha_el.attrib.get("value", "") if sha_el is not None else ""
            items.append((g, n, v, aname, sha_val))

    print(f"Total artifacts to verify against official repos: {len(items)}")
    # Verify a representative or full set with polite concurrency (max 10 workers)
    # First prioritize all non-.pom runtime binaries (.jar/.aar) + all KSP/Kotlin/AndroidX
    limit = int(os.environ.get("VERIFY_LIMIT", "0"))
    if limit > 0:
        items = items[:limit]

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        for res in ex.map(verify_one, items):
            results.append(res)

    counts: dict[str, int] = {}
    mismatches = []
    for r in results:
        st = r["status"]
        counts[st] = counts.get(st, 0) + 1
        if st in ("mismatch", "local_xml_mismatch"):
            mismatches.append(r)

    summary = {
        "total_checked": len(results),
        "counts": counts,
        "mismatches": mismatches,
        "unreachable_samples": [r["id"] for r in results if r["status"] == "unreachable_official"][:15],
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    if mismatches:
        sys.exit(1)


if __name__ == "__main__":
    main()

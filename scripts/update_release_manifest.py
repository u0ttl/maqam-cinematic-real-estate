import hashlib
import json
import os
import re
import subprocess

MANIFEST_PATH = "public/release.json"
APK_PATH = "releases/MAQAM-v4.3.0-release.apk"
AAB_PATH = "releases/MAQAM-v4.3.0-release.aab"
V42_APK_PATH = "releases/MAQAM-v4.2.0-release.apk"
SUMS_PATH = "releases/SHA256SUMS-v4.3.0.txt"
APKSIGNER = "/opt/android-sdk/build-tools/35.0.0/apksigner"


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def fmt_mb(n: int) -> str:
    return f"{n / (1024 * 1024):.1f} MB"


def main():
    assert os.path.exists(APK_PATH), f"Missing {APK_PATH}"
    assert os.path.exists(AAB_PATH), f"Missing {AAB_PATH}"

    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    apk_size = os.path.getsize(APK_PATH)
    apk_sha = sha256_file(APK_PATH)
    aab_size = os.path.getsize(AAB_PATH)
    aab_sha = sha256_file(AAB_PATH)

    cert_out = subprocess.check_output(
        [APKSIGNER, "verify", "--print-certs", APK_PATH], text=True
    )
    m = re.search(r"Signer #1 certificate SHA-256 digest:\s*([0-9a-fA-F]+)", cert_out)
    cert_sha = m.group(1).lower() if m else data.get("signingCertSha256", "")

    data["fileSizeBytes"] = apk_size
    data["fileSizeLabel"] = fmt_mb(apk_size)
    data["sha256"] = apk_sha
    data["aabFileSizeBytes"] = aab_size
    data["aabFileSizeLabel"] = fmt_mb(aab_size)
    data["aabSha256"] = aab_sha
    data["signingCertSha256"] = cert_sha

    if os.path.exists(V42_APK_PATH) and data.get("previousVersions"):
        v42_size = os.path.getsize(V42_APK_PATH)
        v42_sha = sha256_file(V42_APK_PATH)
        data["previousVersions"][0]["fileSizeBytes"] = v42_size
        data["previousVersions"][0]["fileSizeLabel"] = fmt_mb(v42_size)
        data["previousVersions"][0]["sha256"] = v42_sha

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    with open(SUMS_PATH, "w", encoding="utf-8") as f:
        f.write(f"{apk_sha}  MAQAM-v4.3.0-release.apk\n")
        f.write(f"{aab_sha}  MAQAM-v4.3.0-release.aab\n")

    print(f"Updated {MANIFEST_PATH}: APK {data['fileSizeLabel']} ({apk_size} B), sha256={apk_sha}")
    print(f"Updated {MANIFEST_PATH}: AAB {data['aabFileSizeLabel']} ({aab_size} B), sha256={aab_sha}")
    print(f"Cert SHA-256: {cert_sha}")


if __name__ == "__main__":
    main()

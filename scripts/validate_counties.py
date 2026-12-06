import json
import sys
import urllib.request
import urllib.error
from datetime import date, datetime
from pathlib import Path
from jsonschema import Draft202012Validator

DATA_PATH = Path("data/counties.json")
SCHEMA_PATH = Path("schemas/counties.schema.json")
STALE_DAYS = 45


def load_json(path: Path):
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"❌ ERROR: Could not read {path}: {e}")
        sys.exit(1)


def check_schema(data, schema) -> list[str]:
    validator = Draft202012Validator(schema)
    errors = []
    for err in sorted(validator.iter_errors(data), key=str):
        location = " -> ".join(str(p) for p in err.path) or "root"
        errors.append(f"Schema error at [{location}]: {err.message}")
    return errors


def check_staleness(counties) -> list[str]:
    warnings = []
    today = date.today()
    for county in counties:
        name = county.get("name", "Unknown")
        raw_date = county.get("last_verified")
        if not raw_date:
            continue
        verified_date = datetime.strptime(raw_date, "%Y-%m-%d").date()
        age = (today - verified_date).days
        if age > STALE_DAYS:
            warnings.append(
                f"{name}: last verified {age} days ago ({raw_date})."
            )
    return warnings


def check_links(counties) -> tuple[list[str], list[str]]:
    errors = []
    warnings = []
    headers = {"User-Agent": "Mozilla/5.0 (MDCGT Link Checker)"}

    for county in counties:
        name = county.get("name", "Unknown")
        for src in county.get("sources", []):
            url = src.get("url", "")
            req = urllib.request.Request(url, headers=headers, method="HEAD")
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    if resp.status >= 400:
                        errors.append(f"{name}: broken link ({resp.status}) -> {url}")
            except urllib.error.HTTPError as e:
                if e.code in (403, 405, 429):
                    warnings.append(
                        f"{name}: site blocked automated check ({e.code}), spot-check manually -> {url}"
                    )
                else:
                    errors.append(f"{name}: broken link ({e.code}) -> {url}")
            except Exception as e:
                warnings.append(f"{name}: could not reach URL ({e}) -> {url}")

    return errors, warnings


def main():
    data = load_json(DATA_PATH)
    schema = load_json(SCHEMA_PATH)

    schema_errors = check_schema(data, schema)
    stale_warnings = check_staleness(data.get("counties", []))
    link_errors, link_warnings = check_links(data.get("counties", []))

    all_errors = schema_errors + link_errors
    all_warnings = stale_warnings + link_warnings

    if all_warnings:
        print("\n⚠️  WARNINGS (won't block publishing, but worth checking):")
        for w in all_warnings:
            print(f"  - {w}")

    if all_errors:
        print("\n❌ ERRORS (fix these before merging):")
        for e in all_errors:
            print(f"  - {e}")
        sys.exit(1)

    print("\n✅ All checks passed! counties.json is valid and ready to publish.")


if __name__ == "__main__":
    main()

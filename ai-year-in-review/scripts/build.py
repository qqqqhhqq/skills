"""Build a self-contained offline recap from an editorial JSON document."""

from __future__ import annotations

import argparse
import base64
import json
import math
import re
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
THEMES = ("breeze", "print", "orbit", "pop")
KINDS = {"stat", "list", "dialog", "months", "letter", "colors", "coast"}
PATTERN = re.compile(
    r'<script type="application/json" id="annual-data">(.*?)</script>', re.S
)


def ensure(test: bool, message: str) -> None:
    if not test:
        raise ValueError(message)


def text(value: object, where: str) -> None:
    ensure(isinstance(value, str) and bool(value.strip()), f"{where} needs text")


def validate(data: dict) -> dict:
    ensure(isinstance(data, dict), "Expected an object")
    allowed = {"year", "brand", "cover", "theme", "pages"}
    ensure(
        not data.keys() - allowed, f"Unexpected report keys: {data.keys() - allowed}"
    )
    ensure(
        isinstance(data.get("year"), int) and 1000 <= data["year"] <= 9999,
        "Use a four-digit year",
    )
    text(data.setdefault("brand", "Codex"), "brand")
    ensure(data.setdefault("theme", "breeze") in THEMES, f"Choose from {THEMES}")
    ensure(isinstance(data.get("pages"), list) and data["pages"], "Add a page")
    for i, p in enumerate([data.get("cover"), *data["pages"]]):
        label = f"page {i}" if i else "cover"
        ensure(isinstance(p, dict), f"{label} needs an object")
        keys = {"label", "title", "copy", "seconds"}
        for field in ("label", "copy"):
            text(p.get(field), f"{label}.{field}")
        titles = p.get("title")
        ensure(
            isinstance(titles, list) and len(titles) == 2, f"{label}: two title lines"
        )
        for t in titles:
            text(t, f"{label}.title")
        seconds = p.setdefault("seconds", 15 if i else 5)
        ensure(
            type(seconds) in (int, float) and math.isfinite(seconds) and seconds >= 2,
            f"{label}: seconds must be at least 2",
        )
        if i:
            kind = p.get("kind")
            ensure(kind in KINDS, f"{label}: unknown kind")
            keys.update(("note", "kind", "heading"))
            for field in ("note", "heading"):
                if field in p:
                    text(p[field], f"{label}.{field}")
            if kind == "letter":
                keys.update(("paragraphs", "signature"))
                text(p.get("signature"), f"{label}.signature")
                paras = p.get("paragraphs")
                ensure(isinstance(paras, list) and paras, f"{label}: add paragraphs")
                for para in paras:
                    text(para, label)
            elif kind == "coast":
                keys.add("caption")
                text(p.get("caption"), label)
            else:
                keys.add("rows")
                rows = p.get("rows")
                cap = {"months": 12, "stat": 4, "dialog": 4, "colors": 4, "list": 7}[
                    kind
                ]
                ensure(
                    isinstance(rows, list) and 1 <= len(rows) <= cap,
                    f"{label}: 1..{cap} rows",
                )
                if kind == "months":
                    ensure(
                        len(rows) == 12,
                        f"{label}: 12 months required, use list for partial years",
                    )
                if kind == "stat":
                    keys.update(("value", "unit"))
                    text(p.get("value"), f"{label}.value")
                    text(p.get("unit"), f"{label}.unit")
                for row in rows:
                    ensure(
                        isinstance(row, list)
                        and len(row) == (3 if kind == "colors" else 2),
                        f"{label}: row shape",
                    )
                    for item in row:
                        text(item, f"{label}.row")
                    if kind == "colors":
                        ensure(
                            bool(re.fullmatch("#[0-9a-fA-F]{6}", row[1])),
                            f"{label}: color #RRGGBB",
                        )
        ensure(not p.keys() - keys, f"{label} unexpected fields: {p.keys() - keys}")
    return data


def read_story(path: Path, theme: str | None = None) -> dict:
    raw = path.read_text(encoding="utf-8-sig")
    if path.suffix.lower() in (".html", ".htm"):
        match = PATTERN.search(raw)
        ensure(
            match is not None, "HTML has no ai-year-in-review data, supply a story JSON"
        )
        raw = match.group(1)
    data = validate(json.loads(raw))
    if theme:
        ensure(theme in THEMES, "Unknown theme")
        data["theme"] = theme
    return data


def document(data: dict) -> str:
    def read(name: str) -> str:
        return (ASSETS / name).read_text(encoding="utf-8")

    sources = "\n".join(read(s) for s in ("sky.js", "themes.js", "story.js"))
    packed = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
        "<", r"\u003c"
    )
    img = base64.b64encode((ASSETS / "window.png").read_bytes()).decode("ascii")
    return (
        read("page.html")
        .replace("@@IMAGE@@", img)
        .replace("@@CSS@@", read("style.css"))
        .replace("@@SCRIPT@@", sources)
        .replace("@@DATA@@", packed)
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument("--theme", choices=THEMES)
    args = ap.parse_args()
    ensure(args.output.suffix.lower() == ".html", "Choose an HTML output")
    data = read_story(args.input, args.theme)
    result = document(data)
    args.output.parent.mkdir(exist_ok=True, parents=True)
    with args.output.open("x", encoding="utf-8") as out:
        out.write(result)
    print(f"{data['theme']} / {len(data['pages'])} chapters / {args.output}")


if __name__ == "__main__":
    main()

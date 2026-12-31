"""Index dated user messages in specified local exports. Never extract archives."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator, TextIO

LIMIT = 128 * 1024 * 1024
BUDGET = 4 * 1024**3
SUFFIXES = {".jsonl", ".txt", ".json"}
HEADER = re.compile(
    r"^[─━\-]{3,}\s*(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d)\s*·\s*(.*?)\s*[─━\-]{3,}\s*$",
    re.M,
)
SKIP = (
    "# AGENTS.md instructions",
    "<environment_context>",
    "<turn_aborted>",
    "<permissions instructions>",
    "<subagent_notification>",
    "<app-context>",
)
Message = tuple[object, str, str]


def codex(stream: TextIO, issues: Counter) -> Iterator[Message]:
    events, fallback = [], []
    for num, line in enumerate(stream, 1):
        if not line.strip():
            continue
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            issues["malformed_lines"] += 1
            continue
        if not isinstance(row, dict):
            continue
        p = row.get("payload")
        if not isinstance(p, dict):
            continue
        if row.get("type") == "session_meta":
            src = p.get("source")
            if (isinstance(src, dict) and "subagent" in src) or src == "subagent":
                issues["subagents"] += 1
                return
        if row.get("type") == "event_msg" and p.get("type") == "user_message":
            events.append((row.get("timestamp"), p.get("message"), str(num)))
        elif (
            row.get("type") == "response_item"
            and p.get("role") == "user"
            and p.get("type") == "message"
        ):
            parts = [
                c.get("text", "")
                for c in p.get("content", [])
                if isinstance(c, dict) and c.get("type") in ("input_text", "text")
            ]
            fallback.append((row.get("timestamp"), "\n".join(parts), str(num)))
    yield from events or fallback


def transcript(stream: TextIO) -> Iterator[Message]:
    raw = stream.read()
    markers = list(HEADER.finditer(raw))
    for i, header in enumerate(markers):
        if header[2].lower() in {"我", "用户", "user", "you"}:
            end = markers[i + 1].start() if i + 1 < len(markers) else len(raw)
            yield header[1], raw[header.end() : end].strip(), f"turn-{i + 1}"


def chatgpt(stream: TextIO, issues: Counter) -> Iterator[Message]:
    data = json.load(stream)
    for i, thread in enumerate(data if isinstance(data, list) else [data], 1):
        if not isinstance(thread, dict) or "mapping" not in thread:
            continue
        nodes = thread["mapping"]
        key = thread.get("current_node")
        seen = set()
        if not key or key not in nodes:
            issues["missing_active_branch"] += 1
            continue
        while key and key in nodes and key not in seen:
            seen.add(key)
            node = nodes[key]
            msg = node.get("message") or {}
            if (msg.get("author") or {}).get("role") == "user" and not (
                msg.get("metadata") or {}
            ).get("is_visually_hidden_from_conversation"):
                parts = (msg.get("content") or {}).get("parts") or []
                body = "\n".join(x for x in parts if isinstance(x, str))
                yield msg.get("create_time"), body, f"thread-{i}/reverse-{len(seen)}"
            key = node.get("parent")


def files(root: Path, issues: Counter) -> Iterator[tuple[str, TextIO]]:
    paths = sorted(root.rglob("*")) if root.is_dir() else [root]
    remaining = BUDGET

    def fits(size: int) -> bool:
        nonlocal remaining
        if size > min(LIMIT, remaining):
            issues["size_limit"] += 1
            return False
        remaining -= size
        return True

    for p in paths:
        if (
            p.is_symlink()
            or not p.is_file()
            or (root.is_dir() and not p.resolve().is_relative_to(root.resolve()))
        ):
            continue
        try:
            if p.suffix.lower() == ".zip":
                with zipfile.ZipFile(p) as zf:
                    for f in zf.infolist():
                        if (
                            f.is_dir()
                            or Path(f.filename).suffix.lower() not in SUFFIXES
                            or "__MACOSX/" in f.filename
                            or Path(f.filename).name.startswith("._")
                        ):
                            continue
                        if f.flag_bits & 1:
                            issues["encrypted"] += 1
                            continue
                        if fits(f.file_size):
                            with (
                                zf.open(f) as src,
                                io.TextIOWrapper(src, encoding="utf-8-sig") as stream,
                            ):
                                yield f.filename, stream
            elif p.suffix.lower() in SUFFIXES and fits(p.stat().st_size):
                with p.open(encoding="utf-8-sig") as stream:
                    yield p.name, stream
        except (OSError, zipfile.BadZipFile, NotImplementedError):
            issues["unreadable_files"] += 1


def moment(value: object, tz: timezone) -> datetime:
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, tz)
    dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    return dt.astimezone(tz) if dt.tzinfo else dt.replace(tzinfo=tz)


def collect(args: argparse.Namespace) -> dict:
    tz = datetime.strptime(args.offset, "%z").tzinfo
    issues, raw, phrases = Counter(), Counter(), Counter()
    seen, days = set(), set()
    records = []
    for num, root in enumerate(args.inputs, 1):
        src = f"S{num}"
        for file_id, (name, stream) in enumerate(files(root, issues), 1):
            count = 0
            try:
                kind = Path(name).suffix.lower()
                if kind == ".jsonl":
                    messages = codex(stream, issues)
                elif kind == ".txt":
                    messages = transcript(stream)
                else:
                    messages = chatgpt(stream, issues)
                for stamp, body, ref in messages:
                    if (
                        not isinstance(body, str)
                        or not body.strip()
                        or body.lstrip().startswith(SKIP)
                    ):
                        continue
                    count += 1
                    try:
                        dt = moment(stamp, tz)
                    except (ValueError, OverflowError, OSError):
                        issues["bad_timestamps"] += 1
                        continue
                    if dt.year != args.year:
                        continue
                    raw[src] += 1
                    normalized = " ".join(body.split())
                    identity = (
                        int(dt.timestamp()),
                        hashlib.sha256(normalized.encode()).digest(),
                    )
                    if identity in seen:
                        continue
                    seen.add(identity)
                    day = dt.date().isoformat()
                    days.add(day)
                    for phrase in set(args.phrase):
                        phrases[phrase] += normalized.count(phrase)
                    row = {
                        "at": dt.isoformat(timespec="seconds"),
                        "ref": f"{src}/F{file_id}/{ref}",
                    }
                    if args.snippets:
                        row.update(
                            excerpt=normalized[: args.snippets], file=Path(name).name
                        )
                    records.append(row)
                if not count:
                    issues["files_without_recognized_user_text"] += 1
            except (
                ValueError,
                TypeError,
                AttributeError,
                KeyError,
                RecursionError,
                OSError,
                zipfile.BadZipFile,
            ):
                issues["unreadable_or_partial"] += 1
    return dict(
        year=args.year,
        utc_offset=args.offset,
        source_counts=raw,
        unique_messages=len(seen),
        duplicates=sum(raw.values()) - len(seen),
        active_days=len(days),
        first=min(days, default=None),
        last=max(days, default=None),
        days_by_month=dict(sorted(Counter(day[:7] for day in days).items())),
        exact_occurrences=phrases,
        issues=issues,
        records=sorted(records, key=lambda x: x["at"]),
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("inputs", nargs="+", type=Path)
    ap.add_argument("--year", required=True, type=int)
    ap.add_argument(
        "--offset",
        required=True,
        help="Fixed UTC offset such as +08:00 or --offset=-05:00",
    )
    ap.add_argument("--phrase", action="append", default=[])
    ap.add_argument(
        "--snippets",
        type=int,
        default=0,
        help="Private excerpts and filenames, 0..500 characters",
    )
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args()
    if (
        any(not p.exists() for p in args.inputs)
        or not 0 <= args.snippets <= 500
        or any(not x.strip() for x in args.phrase)
        or args.out.exists()
    ):
        ap.error("Check input paths, snippet size, phrases and new output path")
    result = collect(args)
    args.out.parent.mkdir(exist_ok=True, parents=True)
    with args.out.open("x", encoding="utf-8") as out:
        json.dump(result, out, ensure_ascii=False, indent=2)
    print(
        {
            k: result[k]
            for k in (
                "unique_messages",
                "duplicates",
                "active_days",
                "first",
                "last",
                "issues",
            )
        }
    )
    if not result["unique_messages"]:
        raise SystemExit(
            "No dated messages identified. Inspect format, dates, offset and skipped inputs."
        )


if __name__ == "__main__":
    main()

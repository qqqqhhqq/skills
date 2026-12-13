#!/usr/bin/env python3
"""Preserve line-level LRC cues, including timed blanks. Never evaluate lyric files."""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import re

STAMP = re.compile(r"\[(\d+):([0-5]\d)(?:[.:](\d{1,3}))?\]")
OFFSET = re.compile(r"\[offset:\s*([+-]?\d+)\s*\]", re.I)
META = re.compile(r"(?:\[[a-zA-Z][\w-]*:[^\]]*\]\s*)+")
ENHANCED = re.compile(r"<\d+:\d+(?:[.:]\d+)?>")
Cue = tuple[int, int, str]


def read_lrc(path: Path, encoding: str, last_end: int | None) -> list[Cue]:
    """Times are in milliseconds. Positive offset advances display by that many ms."""
    events: dict[int, str] = {}
    shift = None
    for number, raw in enumerate(path.read_text(encoding=encoding).splitlines(), 1):
        line = raw.strip().lstrip("\ufeff")
        if not line:
            continue
        # Some providers prepend credits as JSON instead of bracketed tags.
        if line.startswith("{"):
            info = json.loads(line)
            if (isinstance(info, dict) and isinstance(info.get("t"), (int, float))
                    and isinstance(info.get("c"), list)
                    and all(isinstance(v, dict) and isinstance(v.get("tx"), str)
                            for v in info["c"])):
                continue
        offset = OFFSET.fullmatch(line)
        if offset:
            if shift is not None:
                raise ValueError(f"第 {number} 行重复 offset")
            shift = int(offset[1])
            continue
        if META.fullmatch(line) and not line.lower().startswith("[offset:"):
            continue
        times = []
        while match := STAMP.match(line):
            minute, second, fraction = match.groups()
            ms = int((fraction or "").ljust(3, "0"))
            times.append((60 * int(minute) + int(second)) * 1000 + ms)
            line = line[match.end():].lstrip()
        if not times or ENHANCED.search(line) or re.match(r"\[\d+:", line):
            raise ValueError(f"第 {number} 行格式不明或含逐字时间，请先核对原件")
        for time in times:
            if time in events and events[time] != line:
                raise ValueError(f"{time} ms 有不同内容，请先确定要显示的版本")
            events[time] = line
    if not events or not any(events.values()):
        raise ValueError("未找到带时间的歌词")
    axis = [(time - (shift or 0), events[time]) for time in sorted(events)]
    if axis[-1][1]:
        if last_end is None or last_end <= axis[-1][0]:
            raise ValueError("末句没有退出时间，请听原曲后用 --last-end 指定秒数")
        axis.append((last_end, ""))
    elif last_end is not None and last_end != axis[-1][0]:
        raise ValueError("原件已有收尾空时间戳，请去掉 --last-end")
    rows = [(max(0, start), end, text)
            for (start, text), (end, _) in zip(axis, axis[1:]) if text and end > 0]
    if not rows:
        raise ValueError("offset 后没有有效时间，请核对偏移量")
    return rows


def clock(ms: int) -> str:
    minutes, ms = divmod(ms, 60000)
    hours, minute = divmod(minutes, 60)
    second, ms = divmod(ms, 1000)
    return f"{hours:02}:{minute:02}:{second:02},{ms:03}"


def write_srt(path: Path, rows: list[Cue]) -> None:
    if path.suffix.lower() != ".srt":
        raise ValueError("请指定 .srt 输出路径")
    data = "\n".join(f"{n}\n{clock(a)} --> {clock(b)}\n{text}\n"
                     for n, (a, b, text) in enumerate(rows, 1))
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8", newline="\n") as out:
        out.write(data)


def clip(rows: list[Cue], start: int, end: int | None) -> list[Cue]:
    """Intersect half-open intervals in source milliseconds and rebase exactly once."""
    stop = rows[-1][1] if end is None else end
    return [(max(a, start) - start, min(b, stop) - start, text)
            for a, b, text in rows if b > start and a < stop]


def check_js(path: Path, rows: list[Cue]) -> None:
    """Check the data contract of srt2js.py, not the pixels painted by the page."""
    contents = path.read_text(encoding="utf-8-sig").strip()
    match = re.fullmatch(r"window\.LYRICS\s*=\s*(\[.*\])\s*;?", contents, re.S)
    if not match:
        raise ValueError("需要 srt2js.py 生成的 window.LYRICS 数组")
    actual = json.loads(match[1])
    expected = [(a / 1000, b / 1000, text) for a, b, text in rows]
    if len(actual) != len(expected):
        raise ValueError(f"句数不一致，期望 {len(expected)}，得到 {len(actual)}")
    for n, (row, (a, b, text)) in enumerate(zip(actual, expected), 1):
        if not isinstance(row, list) or row[:3] != [a, b, text]:
            raise ValueError(f"成片第 {n} 句与原 LRC 的时间或文字不符")
    print(f"核对通过，页面数据 {len(expected)} 句的起止时间和文字一致")


def milliseconds(value: str) -> int:
    seconds = float(value)
    if not math.isfinite(seconds) or seconds < 0:
        raise argparse.ArgumentTypeError("请输入非负秒数")
    return round(seconds * 1000)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lrc", type=Path)
    parser.add_argument("--encoding", default="utf-8-sig")
    parser.add_argument("--last-end", type=milliseconds, help="末句唱完的原曲秒数")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("-o", "--out", type=Path, help="新建整曲或选段的 SRT")
    mode.add_argument("--check-js", type=Path, help="核对 srt2js.py 的输出")
    parser.add_argument("--start", type=milliseconds, default=0,
                        help="片头在原曲中的秒数，选段字幕从 0 计时")
    parser.add_argument("--end", type=milliseconds, help="片尾在原曲中的秒数")
    args = parser.parse_args()
    if args.end is not None and args.end <= args.start:
        parser.error("--end 必须晚于 --start")
    try:
        full = read_lrc(args.lrc, args.encoding, args.last_end)
        rows = clip(full, args.start, args.end)
        if args.out:
            if not rows:
                parser.error("选段没有歌词，核对范围，纯器乐段可用空的 LYRICS 数组")
            write_srt(args.out, rows)
            gaps = sum(a[1] < b[0] for a, b in zip(rows, rows[1:]))
            print(f"{len(rows)} 句，句间留白 {gaps} 处，末句到 {clock(rows[-1][1])}")
        else:
            check_js(args.check_js, rows)
    except (ValueError, OSError, LookupError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()

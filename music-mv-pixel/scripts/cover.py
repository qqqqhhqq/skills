#!/usr/bin/env python3
"""Attach a PNG to a rendered music video or verify an existing MP4. Does not draw titles."""
from __future__ import annotations

import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess


def run(*command: str) -> bytes:
    result = subprocess.run(command, capture_output=True)
    if result.returncode:
        raise ValueError(result.stderr.decode("utf-8", errors="replace").strip())
    return result.stdout


def streams(movie: Path) -> tuple[list[int], list[int]]:
    data = json.loads(run("ffprobe", "-v", "error", "-of", "json", "-show_entries",
                          "stream=index,codec_type:stream_disposition=attached_pic",
                          str(movie)))
    videos, covers, audio = [], [], []
    for stream in data["streams"]:
        if stream["codec_type"] == "video":
            target = covers if stream["disposition"]["attached_pic"] else videos
            target.append(stream["index"])
        elif stream["codec_type"] == "audio":
            audio.append(stream["index"])
        else:
            raise ValueError("本工具只处理单画轨、单音轨的 MV，请单独保留其他轨道")
    if len(videos) != 1 or len(audio) != 1:
        raise ValueError("需要一条主画轨和一条音轨")
    return [videos[0], audio[0]], covers


def check(args: argparse.Namespace) -> None:
    movie, png = args.video.resolve(), args.png.resolve()
    data = png.read_bytes()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("请提供原始 PNG 封面")
    first = args.first_frame
    if first and (first.exists() or first.suffix.lower() != ".png"):
        raise ValueError("--first-frame 请用新的 PNG 文件名")
    tracks, covers = streams(movie)
    fields = {"title": args.title, "artist": args.artist, "comment": args.credit}
    if args.out:
        out = args.out.resolve()
        if out.suffix.lower() != ".mp4" or out.exists():
            raise ValueError("-o 请用新的 MP4 文件名")
        metadata = [v for k, text in fields.items() if text
                    for v in ("-metadata", f"{k}={text}")]
        out.parent.mkdir(parents=True, exist_ok=True)
        run("ffmpeg", "-nostdin", "-v", "error", "-n", "-i", str(movie),
            "-i", str(png), "-map", f"0:{tracks[0]}", "-map", f"0:{tracks[1]}",
            "-map", "1:v:0", "-c", "copy", "-disposition:v:1", "attached_pic",
            "-movflags", "+faststart", *metadata, str(out))
        movie = out
        tracks, covers = streams(movie)
    elif any(fields.values()):
        raise ValueError("修改元数据需指定 -o 新文件名")
    if len(covers) != 1:
        raise ValueError(f"应只有一幅内嵌图，发现 {len(covers)} 幅")
    extract = ["ffmpeg", "-nostdin", "-v", "error", "-i", str(movie), "-map"]
    raw = run(*extract, f"0:{covers[0]}", "-frames:v", "1", "-c:v", "copy",
              "-f", "image2pipe", "pipe:1")
    if raw != data:
        raise ValueError("内嵌图与提供的 PNG 不同")
    print(f"内嵌 PNG 一致，SHA-256 {sha256(data).hexdigest()}")
    if first:
        first.parent.mkdir(parents=True, exist_ok=True)
        run(*extract, f"0:{tracks[0]}", "-frames:v", "1", "-update", "1",
            "-n", str(first.resolve()))
        if not first.is_file() or first.stat().st_size == 0:
            raise ValueError("无法解码主画轨首帧")
        print(f"已单独解码主画轨首帧 {first}，请看图和片头试片核对文字与停留时间")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("png", type=Path)
    parser.add_argument("-o", "--out", type=Path, help="另存带封面的 MP4，省略则只检查")
    parser.add_argument("--first-frame", type=Path, help="导出主画轨首帧供目检")
    for name in ("title", "artist", "credit"):
        parser.add_argument("--" + name)
    try:
        check(parser.parse_args())
    except (ValueError, OSError, KeyError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()

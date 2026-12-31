"""Preview four looks, proof every page, or encode the full silent vertical film."""

from __future__ import annotations

import argparse
import base64
import json
import math
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

from build import THEMES, document, ensure, read_story

SHOT = "([p,t]) => {annual.draw(annual.starts[p]+t);return window.layoutIssues}"
GALLERY = """async images=>{
 const c=document.createElement('canvas');c.width=1520;c.height=1430;
 const ctx=c.getContext('2d');ctx.fillStyle='#f7f4ee';ctx.fillRect(0,0,c.width,c.height);
 ctx.textBaseline='middle';ctx.textAlign='center';
 for (let i=0;i<images.length;i++){
   const x=28+(i%4)*370,y=i<4?98:750;
   const img=new Image();img.src='data:image/jpeg;base64,'+images[i].src;
   await img.decode();ctx.drawImage(img,x,y,352,626);
   if(i<4){
     ctx.fillStyle='#132e49';ctx.font='bold 27px sans-serif';
     ctx.fillText('0'+(i+1)+'  '+images[i].name,x+176,39);
     ctx.font='17px Georgia';ctx.fillText(images[i].theme,x+176,69);
   }
 }
 return c.toDataURL('image/jpeg',.96).split(',')[1];
}"""


def photo(tab) -> bytes:
    shot = tab.send(
        "Page.captureScreenshot",
        {
            "format": "jpeg",
            "quality": 95,
            "fromSurface": True,
            "optimizeForSpeed": True,
        },
    )
    return base64.b64decode(shot["data"])


def gallery(page, tab, dest: Path, selected: str) -> None:
    images = []
    for i in [0, 1]:
        for theme in THEMES:
            name = page.evaluate("key=>{annual.swap(key);return looks[key][0]}", theme)
            issues = page.evaluate(SHOT, [i, 1.92])
            ensure(not issues, f"Preview layout {theme} {i}: {issues}")
            data = base64.b64encode(photo(tab)).decode("ascii")
            images.append(dict(src=data, name=name, theme=theme))
    result = base64.b64decode(page.evaluate(GALLERY, images))
    with dest.open("xb") as out:
        out.write(result)
    page.evaluate("key=>annual.swap(key)", selected)


def encode(page, tab, folder: Path, dest: Path, speed: float, fps: int) -> None:
    file = folder / "video.mp4"
    duration = page.evaluate("annual.duration")
    count = round(duration / speed * fps)
    command = [
        "ffmpeg",
        "-v",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        str(fps),
        "-c:v",
        "mjpeg",
        "-i",
        "pipe:0",
        "-map",
        "0:v:0",
        "-an",
        "-vf",
        "scale=1080:1920:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-c:v",
        "libx264",
        "-crf",
        "16",
        "-preset",
        "veryfast",
        "-movflags",
        "+faststart",
        str(file),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
        assert proc.stdin is not None
        try:
            for frame in range(count):
                page.evaluate("t=>annual.draw(t)", frame * speed / fps)
                proc.stdin.write(photo(tab))
                if frame % (fps * 10) == 0:
                    print(f"Frames {frame}/{count}", flush=True)
        finally:
            proc.stdin.close()
        ensure(proc.wait() == 0, "Encoder failed")
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(file)]
        )
    )["streams"]
    ensure(len(meta) == 1, "Expected one silent video stream")
    v = meta[0]
    ensure(
        (v["codec_name"], v["width"], v["height"], v["pix_fmt"])
        == ("h264", 1080, 1920, "yuv420p"),
        "Unexpected format",
    )
    ensure(
        int(v["nb_frames"]) == count
        and abs(float(v["duration"]) - duration / speed) < 1 / fps,
        "Unexpected frame count or duration",
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-xerror", "-i", str(file), "-f", "null", "-"],
        check=True,
    )
    with dest.open("xb") as out, file.open("rb") as src:
        shutil.copyfileobj(src, out)
    print(f"Silent H.264 / {float(v['duration']):.2f}s / {dest}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input", type=Path)
    ap.add_argument("--theme", choices=THEMES)
    ap.add_argument("--proof", type=Path, help="New directory of review frames")
    ap.add_argument(
        "--gallery", type=Path, help="Cover and page one in all four looks, JPEG"
    )
    ap.add_argument("--mp4", type=Path)
    ap.add_argument("--speed", type=float, default=1.5)
    ap.add_argument("--fps", type=int, choices=[24, 25, 30], default=30)
    args = ap.parse_args()
    ensure(
        any((args.mp4, args.proof, args.gallery)), "Request --proof, --gallery or --mp4"
    )
    ensure(
        math.isfinite(args.speed) and args.speed > 0, "Choose a positive playback speed"
    )
    for path, suffix in [(args.mp4, (".mp4",)), (args.gallery, (".jpg", ".jpeg"))]:
        if path:
            ensure(
                not path.exists() and path.suffix.lower() in suffix,
                f"Use a new {suffix} path",
            )
            path.parent.mkdir(parents=True, exist_ok=True)
    if args.mp4:
        ensure(
            shutil.which("ffmpeg") and shutil.which("ffprobe"),
            "Install FFmpeg with ffprobe",
        )
    data = read_story(args.input, args.theme)
    if args.proof:
        args.proof.mkdir(parents=True, exist_ok=False)
    # Some Windows sandboxes redirect LOCALAPPDATA away from the user's browser cache.
    if os.name == "nt" and "PLAYWRIGHT_BROWSERS_PATH" not in os.environ:
        cache = Path.home() / "AppData" / "Local" / "ms-playwright"
        configured = Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright"
        if not configured.is_dir() and cache.is_dir():
            os.environ["PLAYWRIGHT_BROWSERS_PATH"] = str(cache)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        folder = Path(temp)
        source = folder / "recap.html"
        source.write_text(document(data), encoding="utf-8")
        scale = 2.5 if args.mp4 or args.proof else 1
        browser = pw.chromium.launch(
            args=[f"--force-device-scale-factor={scale}", "--disable-gpu"]
        )
        page = browser.new_page(
            viewport={"width": 432, "height": 768}, device_scale_factor=scale
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)[:150]))
        page.context.set_offline(True)
        page.goto(source.as_uri() + "#capture")
        page.evaluate("window.annualReady")
        ensure(not errors and page.evaluate("!!window.annual"), f"Page error {errors}")
        tab = page.context.new_cdp_session(page)
        if args.gallery:
            gallery(page, tab, args.gallery, data["theme"])
            print("Style preview", args.gallery)
        if args.proof:
            # The offline reader can switch looks on any chapter, including long pages.
            for theme in THEMES:
                if theme == data["theme"]:
                    continue
                page.evaluate("key=>annual.swap(key)", theme)
                for i in range(len(data["pages"]) + 1):
                    warnings = page.evaluate(SHOT, [i, 1.93])
                    errors.extend(f"{theme} {i}: {w}" for w in warnings)
            page.evaluate("key=>annual.swap(key)", data["theme"])
        if args.proof or args.mp4:
            for i in range(len(data["pages"]) + 1):
                warnings = page.evaluate(SHOT, [i, 1.93])
                errors.extend(f"{data['theme']} {i}: {w}" for w in warnings)
                if args.proof:
                    (args.proof / f"{i:02}.jpg").write_bytes(photo(tab))
            ensure(not errors, f"Check layout before video export: {errors}")
            print(
                "Layout passed",
                len(data["pages"]) + 1,
                "screens,",
                4 if args.proof else 1,
                "look(s)",
            )
        if args.mp4:
            encode(page, tab, folder, args.mp4, args.speed, args.fps)
        browser.close()


if __name__ == "__main__":
    main()

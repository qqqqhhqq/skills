# 新建项目与原曲时钟

文中 `$S` 表示当前技能的绝对目录，由正在读取的 `SKILL.md` 所在位置确定。`$py` 是项目 Python 的路径，`$song`、`$lrc` 是用户实际文件路径。命令以项目根目录的 PowerShell 为例。其他系统换成相应的路径和调用语法。用脚本前先检查输出是否存在，已有工程按需更新，避免覆盖用户文件。

## 最小环境

1. 听歌、讨论和写分镜可以直接开始。进入渲染时运行 `& $py -B "$S/scripts/check_env.py"`。使用 Python 3.9+、Node 18+、FFmpeg 与 ffprobe、本地 Chromium 浏览器和项目内的 Puppeteer。Windows 出现中文编码错误时先设 `$env:PYTHONUTF8='1'`。
2. 优先沿用已有项目环境。缺依赖时先看现有授权，只安装当前步骤需要的部分。可用 `uv venv .venv` 新建环境，`uv pip install --python .venv/Scripts/python.exe -r "$S/requirements.txt"` 和 `npm install puppeteer-core` 安装。项目已有 LRC / SRT 时无需安装 Whisper。浏览器不在常规位置可设 `CHROME_PATH`。不为这支片改变全局环境。
3. 全新项目在 `mv/` 不存在时运行 `Copy-Item -LiteralPath "$S/assets/mv" -Destination ./mv -Recurse`。在副本里创作。已有工程先备份改动范围，按需合并脚本。模板自带 `kit.js` 及其 MIT 许可、Fusion Pixel 12px 等宽简体字库和许可。分发工程时一并保留。不要把项目输出写回技能目录。

## 先对齐时间轴

```powershell
& $py -B "$S/scripts/analyze_song.py" $song -o song-analysis.json --js mv/song.js
```

依据原曲核听开头、主歌、副歌、尾奏的鼓点和乐器进入。分段候选来自音色变化，结合人声回返判断主副歌。人耳更自然的主拍可能是自动结果的一半或两倍。遇到争议，把同一动作在两个节拍版本各做一小段，试听并记录为什么选定其中一个。需要时加 `--tempo-hint 数值` 重新测，保留原测量供比较。例片从 160 BPM 改用 80 BPM 得到 278 拍，换歌要重测。保留实际的 `SONG.beats`，不按固定 BPM 等分全曲。

## 歌词输入

- **有普通 LRC**。只读文件生成 SRT，最后重读原件与生成的 JS 做文本及毫秒对照。完整保留句中空格、重复时间标签和空时间戳形成的空白。`[offset:+100]` 按提前 100 ms 解读，拿首句核听。支持 UTF-8 BOM，其他编码指定 `--encoding gb18030` 等。识别常见的 `t`、`c[].tx` 创作信息行，另外核对这些行的用途。若有未识别格式、逐字标签或同一时间双语冲突，保留原始数据，先处理版本和显示方式。
- **无末句结束标记**。听最后一个字、混响及尾奏的边界，选择退出点，两个 LRC 命令都加 `--last-end 原曲秒数`。原项目是 198.04 秒。拿不准就标为待确认。空白标签明确结束的文件无需补值。
- **已有 SRT**。保留已认可的时间轴，直接执行中间一行。若与 LRC 冲突，遵守用户指定的来源。**只有音频**时可用现有本地转写能力做草稿，标出不确定句序和时间请用户核对。无歌词片新建 `mv/lyrics.js`，内容为 `window.LYRICS = [];`。

```powershell
& $py -B "$S/scripts/lrc_to_srt.py" $lrc -o lyrics.srt
& $py -B "$S/scripts/srt2js.py" lyrics.srt -o mv/lyrics.js
& $py -B "$S/scripts/lrc_to_srt.py" $lrc --check-js mv/lyrics.js
```

LRC 工具只新建 SRT，改稿可用 `lyrics-r2.srt`。此检查验证时间表和原文，实际着色、遮挡和字形还要看画面。逐字源可另存 `lyrics-words.json` 并用 `srt2js.py --words`，参考脚本头部格式说明。模板默认整句显示，有逐字时间也须明确编排显色方式。

## 只截一段时

以原曲 [24, 64) 秒为例。保存原曲轴的 SRT，项目里的 0 秒就是原曲 24 秒。

| 步骤 | 参数或时钟 |
|---|---|
| `analyze_song.py` | `--offset -24 --end 64`。输出的 JS 用成片秒，分析 JSON 保留原曲时间信息 |
| `srt2js.py` / `lrc_to_srt.py --check-js` | 前者加 `--offset -24 --end 64`，后者加 `--start 24 --end 64`。跨边界的整句保留原文，显示时间裁至 0–40 秒 |
| 分镜、重音、`window.PLAN`、`--times` | 都用成片秒。正式输出时长为 40 秒 |
| `finalize_audio.py` | 全段加 `--start 24`，只试渲成片第 8–12 秒则加 `--start 32`，非整帧边界用渲染器打印的实际秒 |
| `contact_sheet.py --srt` | 使用原曲轴 SRT 时加 `--offset -24`，短试片相应改为 `-32` |
| `video_rhythm.py` | 全段从分析文件读取起点，或显式 `--offset -24`。检查短试片时加 `--offset -32`，`--plan` 等时间按试片起点平移 |

用户还需要选段 SRT，直接从原 LRC 运行 `& $py -B "$S/scripts/lrc_to_srt.py" $lrc --start 24 --end 64 -o clip.srt`，必要时补原曲的 `--last-end`。若改用这份从零起算的 SRT 做 JS 或接触表，去掉对应的 `--offset` 和 `--end`，避免二次平移。以原 LRC 进行 `--check-js` 时保留区间参数。

在 `song.md` 记录版本、截取区间、画幅、帧率、歌词来源、末句退出依据、空白段、BPM 选择、实际拍点、情绪结构和重要决定。若只有讨论授权，不提前建立整个工程。

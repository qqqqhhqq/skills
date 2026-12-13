# 试片、可见封面与交付

见 [制作与时间轴](production.md) 的路径变量。下例以整首横屏第一版为例。按实际镜头、帧率、片段起点和未使用的版本号替换。创建 `review/`、`temp/` 等输出目录，检查命令退出状态。

## 草图与原声试片

```powershell
node "$S/scripts/render_frames.mjs" --page 'mv/index.html?lyrics=0' --times 1,8.2,15.1 --out sketches/r1
& $py -B "$S/scripts/contact_sheet.py" --images sketches/r1 -o review/storyboard-r1.png
node "$S/scripts/render_frames.mjs" --page mv/index.html --fps 30 --format png --from 20 --to 35 --out temp/frames-r1 --encode temp/try-r1.mp4
& $py -B "$S/scripts/finalize_audio.py" temp/try-r1.mp4 $song -o review/try-r1.mp4 --start 20
```

先在镜头表里实现关键姿势，按分镜取帧。草图用独立目录，避免旧图混入。试片选一处最难的 10–20 秒，可能是换龄、物体接续或歌词避人。保留一两拍上下文，按出图脚本打印的起点配音。重点看动作准备和重音、字幕抬起和复位、转场遮挡是否衔接。封面修改另给从 0 秒到第一镜稳定后的有声预览。

## 封面要交付什么

| 用户的意思 | 操作 | 验收 |
|---|---|---|
| 片头封面页、开场显示片名 | 在主画轨从第一帧绘制，复用主角和故事里的物件转场 | 解码主视频首帧，并看正常速度的片头能否读完 |
| 单独一张发平台 | 从页面导出原尺寸 PNG，按发布比例看裁切 | 直接展示图片，留可下载原图 |
| 文件缩略图、播放器封面 | 把 PNG 作为 MP4 的 `attached_pic` | 从 MP4 提取内嵌图，和原 PNG 比对 |

用户说“给这支 MV 加个封面”又没限定形式时，优先保证播放时能看到，另交 PNG，MP4 可一并嵌入。若明确要无字前奏、单独封面或只改缩略图，服从具体要求。用户说“封面页没有”先抽主画轨和查看播放时长，别只重复嵌图。

片头举例，在 `index.html` 中用真实项目数据替换 `const card = null;`。用户明确沿用本次合作署名时，大小写和顺序用 `MV 制作 · cole & astra`。其他创作者按实际指定填写。无需署名时去掉 `credit` 字段。

```js
const card = {name:'夏日末班车', artist:'沿海小站', credit:'MV 制作 · cole & astra'};
```

首帧就给清楚的歌名、艺人和选定署名，文字下留人物空间。标题过长要重排。通常有 2–3 秒可读即可，依据前奏调整。模板取 2.6 秒后的第一拍作演示，正式换成自己的落点。前奏太短时另选衔接或仅交用户同意的静图。原曲从 0 秒开始，不能为加标题把已对齐的音画向后挪。`cover.py` 只做封装和检查，**不会画片头**。

## 全片与封面封装

```powershell
node "$S/scripts/render_frames.mjs" --page mv/index.html --format png --fps 30 --out temp/frames-r1 --encode temp/render-r1.mp4
& $py -B "$S/scripts/finalize_audio.py" temp/render-r1.mp4 $song -o temp/sound-r1.mp4 --start 0
node "$S/scripts/render_frames.mjs" --page mv/index.html --times 0 --out review --name r1-cover
& $py -B "$S/scripts/cover.py" temp/sound-r1.mp4 review/r1-cover.png -o mv-r1.mp4 --first-frame review/r1-first.png
```

- 无内嵌封面时直接把 `finalize_audio.py` 输出到新的交片文件名，省去最后两行。另选静图时用相应的 `--times`。片段、开场或重复渲染的输出一律用新的文件名或明确的缓存范围。
- `cover.py` 面向一条视频和一条音轨，流复制为新文件，替换已有的内嵌图。可加 `--title`、`--artist`、`--credit` 写元数据。省略 `-o` 只核对已有的内嵌 PNG，仍可用 `--first-frame` 单独导出实际播放首帧。H.264 有损，主画面和原图用目视核对。内嵌 PNG 应逐字节相同。
- 帧缓存命中时渲染器跳过已有文件。只有经确认内容未变的帧才可复用。修改后在独立版本目录重渲，或对受影响区间用 `--from A --to B --force` 重渲，再用全段命令接片。包含转场前后重叠范围。改字体、色板、人物或时间轴要重算所有依赖镜头。草图、草稿、试片分辨率与正式帧缓存不能混用。

## 每版核验

```powershell
& $py -B "$S/scripts/contact_sheet.py" mv-r1.mp4 --every 0.5 -o review/r1-full.jpg
& $py -B "$S/scripts/contact_sheet.py" mv-r1.mp4 --srt lyrics.srt --guides wide -o review/r1-lyrics.jpg
& $py -B "$S/scripts/contact_sheet.py" mv-r1.mp4 --around 3.042,8.15 --step 0.05 -o review/r1-cuts.jpg
& $py -B "$S/scripts/video_rhythm.py" mv-r1.mp4 --analysis song-analysis.json --plan 3.042,8.15 -o review/r1-rhythm.json
ffprobe -v error -show_entries 'stream=codec_name,width,height,avg_frame_rate,start_time,duration,nb_frames:stream_disposition=attached_pic' -of json mv-r1.mp4
ffmpeg -v error -xerror -i mv-r1.mp4 -map 0:V:0 -map 0:a:0 -f null -
```

1. **实际画面**。`--around` 与 `--plan` 用本片全部计划落点，取自渲染器打印的 `window.PLAN`。大写 `V` 跳过内嵌图。检查所有分表和 4–6 张不同景别的原尺寸帧，特别看开头、手部、人数、重复机位、末帧和意外黑帧。纯音乐按段检查，跳过歌词表。竖屏可用 `--guides douyin` 并按实际平台留白。
2. **节奏**。逐项复看计划外切点、停稳明显偏早或偏晚、连续一秒以上几乎静止和大轮廓不动的段落。以转场前后逐帧条和声音为准。画面变化峰值距选定拍点能压到约两帧可作参考，柔和衔接以落位为准。明确设计的镜内大动作加 `--inshot`，刻意等待的空镜加 `--hold 起点-终点`，不要用标记掩盖缺陷。缓慢过渡可能无自动切点。
3. **字幕**。复核文字、句数、句间空白、首尾点。关键边界前后各看一帧，强调时刻查安全区和遮挡。有歌词律动时说明逐字数据或人工短语标注的依据。不能只凭数据核对就报告逐帧视觉检查通过。
4. **声画**。期望帧数按渲染器 `Math.round(时长 × fps)`。核对视频和音频起点、时长、帧率、全片解码及首中尾瞬态。长度差超过一帧要查。比较原曲相同段和输出的综合响度、真峰值。通常保持响度差在 1 dB 内，若 AAC 削波，按本曲测量用 `--target-lufs` 小幅降低并复测。纯画面修改优先复用已验收且时钟一致的音轨，声称未变前核对流哈希。
5. **交付**。主文件 `mv-rN.mp4`、本轮相关的封面图和有声短片优先。简述变动的时刻、测过的指标和剩余限制，保留可编辑源文件。报告哪些是实际检测，哪些还需要用户听感判断。

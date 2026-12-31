# 取材与制作

脚本均在本 Skill 的 scripts 目录。以下用相对路径演示，执行时将脚本与示例路径解析到 Skill 目录，所有输入输出路径解析到当前任务的工作区。Python 3.10+，UTF-8。选择新文件名和新校样目录，保留旧版。写稿时无需安装渲染依赖。

## 可选的记录索引

有现成稿件或少量文字时可直接阅读。需要合并多台设备的记录时，逐一指定用户授权的文件、专用目录或 ZIP。示例使用固定 UTC+08:00，根据用户所在时区修改。跨夏令时的边界另行复核。

```sh
python -B scripts/index_logs.py work/desktop work/laptop.zip --year 2025 --offset +08:00 --out work/private/index.json
```

- 支持 Codex rollout JSONL 中的 event_msg.user_message，每个文件无此类事件时回退到 response_item 的用户文本。跳过标记为子代理的会话。支持带 mapping 和 current_node 的 ChatGPT JSON 当前分支，以及用“────────  2025-01-01 09:30:00  ·  我  ────────”分隔说话人的 TXT。普通纯文本、其他格式或无日期资料直接按上下文阅读。
- 目录只指定导出资料所在位置。ZIP 只读，不落地解压，不跟进内层压缩包。每个文件限 128 MiB，每个输入限 4 GiB。只处理 UTF-8。检查 issues、first、last 和 source_counts，核对原件样本。遇到缺失、解析异常或超限要说明覆盖范围，再针对明确的格式处理。不要将零匹配理解为没有交流。
- 以秒级时间和归一空白的用户文本去重。相同内容在不同秒会保留，同秒同文可能合并。导出时间漂移、跨格式、重命名的工作要人工复核。source_counts 为去重前命中数。records 的 S 和 F 分别按输入顺序、该输入的可读文件顺序编号。其余定位符为 JSONL 行号、TXT 发言顺序或 ChatGPT 对话及反向节点顺序。
- 需要线索时加 `--snippets 120` 生成私有短摘录与文件名，可能含原始身份信息。可重复用 `--phrase 试录` 在归一后的用户文本中做区分大小写的字面计数。索引只用于定位，引用、成果和时间应回查原文及附件。不要把日志或私有索引传给网页构建器。

## 把公开稿写成 JSON

以 [demo.json](demo.json) 为可运行的虚构样例。新建独立稿件，不沿用样例人物、时间、地点、成果或结论。只选有素材支撑的页面。没有数字可全用文字。长内容拆成连续两屏。不要把原始对话整包粘入。

- 顶层必填 year 为四位整数、cover 为对象、pages 为非空数组。brand 是简短署名，公开版可用“年度回顾”。theme 取 breeze、print、orbit 或 pop。顺序与对比图一致。
- 封面和正文都需 label 短标签、title 两个非空字符串组成的数组、copy 导语。封面标题建议每行 6 字左右，正文每行约 10 字，封面导语两行内。可写换行转义。seconds 表示原速秒数，最少 2，默认封面 5、正文 15。可按内容单页调整。正文另需 kind，可加 heading 卡片小标题、note 一句落款或必要的统计口径。其余字段按表使用。
- 除 year 和 seconds，单项文字和数字均为字符串。构建器拒绝额外字段。静态展开所有关键信息，避免靠点击、悬停、等待滚动来补齐意思。

| kind | 新增字段 | 适用内容 |
|---|---|---|
| stat | value、unit 和 1–4 行 rows，每行 [短标签, 解释] | 一个有意义的数和它的影响 |
| list | 1–7 行 rows，每行 [短标签, 具体事实] | 成果、关键词、阶段变化或建议 |
| dialog | 1–4 行 rows，每行 [说话人, 短句] | 选择、分歧或转折 |
| months | 按序 12 行 rows，每行 [两位月份, 短事件] | 资料覆盖全年时使用，部分月份用 list |
| colors | 1–4 行 rows，每行 [色名, #RRGGBB, 联想依据] | 从故事提炼的年度色 |
| coast | caption 明信片题字 | 仅用于有海边经历的故事 |
| letter | paragraphs 短段落数组、signature 署名 | 给下一年的短笺 |

## 对比、换肤与导出

只试画风可直接展示 [styles.jpg](styles.jpg) 或运行第一条。使用自己的资料时换成自己的 story.json。构建离线互动 HTML 只需要 Python 标准库。

```sh
python -B scripts/build.py references/demo.json outputs/choose.html
python -B scripts/build.py work/story.json outputs/recap.html --theme orbit
python -B scripts/render.py outputs/recap.html --gallery outputs/looks.jpg --proof work/review
python -B scripts/render.py outputs/recap.html --mp4 outputs/recap.mp4 --speed 1.5 --fps 30
```

- 网页支持点击开始、左右滑动或方向键翻页、拖动进度、调速。点“画风”即可切换，再打开“画风”点“保存此风格的网页”。下载副本记录所选画风，播放进度与临时倍速不会写入。浏览器内切换不会回传选择。导出视频时用用户指定的主题、已保存副本或传入 `--theme pop` 覆盖。
- 两个脚本均可读取本 Skill 生成的 HTML，只解析内嵌的 annual-data 数据，重建可信模板。其他 HTML 应先阅读其可见文案、展开区和已有时间轴，再映射成 JSON，保留指定的事实、顺序和节奏。用户明确要求保留外部模板时，直接针对原模板制作。
- render.py 需要 Python Playwright、对应 Chromium 和可用的中文字体。优先使用现有环境。缺少时可在工作区使用 `uv run --with playwright python -m playwright install chromium`，随后用 `uv run --with playwright python -B` 代替示例的 Python 启动命令。MP4 另需含 libx264 的 ffmpeg 及 ffprobe 在 PATH 上。注意环境的联网、安装授权和资源限制。无需素材联网或音频服务。
- gallery 并列封面和第一张正文。proof 检查所有页面的四款布局，为选中款保存逐页 JPEG。检查中文缺字、遮挡和阅读时间，必要时删冗词、拆页或增加 seconds。检查失败需修稿并输出到新目录。合并 proof 与 mp4 可在失败时阻止编码。只指定 mp4 会检查选中主题。视频逐帧渲染，1080×1920，H.264，yuv420p，无音轨，默认 30 fps。实际时长为各页秒数之和除以倍速，允许一帧舍入误差。脚本用 ffprobe 验证轨道、帧数与时长，随后完整解码。还要抽看首尾、密集页及转场。
- 若只需加速已有无声 MP4，先确认原速、目标相对倍速及无音轨，再用 `ffmpeg -n -i input.mp4 -vf "setpts=(PTS-STARTPTS)/1.5,fps=30" -an -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart faster.mp4`。已加速文件避免重复提速。有声输入尊重原要求并同步处理声音。

# 个人 Skills

这里存放我在实际项目中整理的 Agent Skills。每个技能有一个同名目录，入口是 `SKILL.md`。

## 技能目录

| 技能 | 用途 |
| --- | --- |
| [ai-year-in-review](ai-year-in-review/SKILL.md) | 从对话和生活片段写出 AI 眼中的年度画像，回顾共同完成的事。可选四种画风，生成互动网页和无声竖屏视频。 |
| [music-mv-pixel](music-mv-pixel/SKILL.md) | 和 Agent 一起读歌、定人物、画分镜，按音乐节拍制作像素风 MV，加入歌词、片头与署名。 |

## 用 Codex 创作

把要使用的技能目录放到本机的 `~/.codex/skills/` 下。已安装同名技能时，先比较两份内容，保留本地改动。重新打开 Codex 会话后，可以直接使用下面的提示词。

### AI 眼中的这一年

> 用 $ai-year-in-review 读我提供的年度记录，先让我选画风，再做一份朋友也能看懂的个人年报。讲讲我们一起做成了什么、你眼中的我是什么样的人，最后给明年的我一个具体建议。

[四款画风对比](ai-year-in-review/references/styles.jpg) · [虚构示例](ai-year-in-review/references/demo.json) · [取材与制作](ai-year-in-review/references/production.md)

生成离线网页只需 Python 3.10 或更高版本。导出视频还需 Playwright、Chromium 和 FFmpeg。个人对话、私有索引和年报成片留在各自的创作项目中。

### 像素风音乐 MV

> 用 $music-mv-pixel 和我一起做这首歌的 MV，先聊故事和画风，确认后再看样图。

[制作环境与时间轴](music-mv-pixel/references/production.md) · [故事与分镜](music-mv-pixel/references/story.md) · [像素表演与字幕](music-mv-pixel/references/pixel.md) · [渲染与交付](music-mv-pixel/references/delivery.md)

## 维护方式

- 新增技能时，在仓库根目录创建与技能同名的文件夹，放入 `SKILL.md`、所需脚本、参考资料与素材，再更新这里的目录。
- 在仓库中维护技能版本。修改后核对 Git 差异，按技能提交并推送。独立安装的本地副本需要另行同步。
- 歌曲、歌词、成片和渲染缓存留在各自的创作项目中。保留随技能分发的第三方素材与代码许可。

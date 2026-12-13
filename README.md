# 个人 Skills

这里存放我在实际项目中整理的 Agent Skills。每个技能有一个同名目录，入口是 `SKILL.md`。

## 技能目录

| 技能 | 用途 |
| --- | --- |
| [music-mv-pixel](music-mv-pixel/SKILL.md) | 和 Agent 一起读歌、定人物、画分镜，按音乐节拍制作像素风 MV，加入歌词、片头与署名。 |

## 用 Codex 创作

把要使用的技能目录放到本机的 `~/.codex/skills/` 下。已安装同名技能时，先比较两份内容，保留本地改动。重新打开 Codex 会话后，可以直接使用下面的提示词。

> 用 $music-mv-pixel 和我一起做这首歌的 MV，先聊故事和画风，确认后再看样图。

[制作环境与时间轴](music-mv-pixel/references/production.md) · [故事与分镜](music-mv-pixel/references/story.md) · [像素表演与字幕](music-mv-pixel/references/pixel.md) · [渲染与交付](music-mv-pixel/references/delivery.md)

## 维护方式

- 新增技能时，在仓库根目录创建与技能同名的文件夹，放入 `SKILL.md`、所需脚本、参考资料与素材，再更新这里的目录。
- 在仓库中维护技能版本。修改后核对 Git 差异，按技能提交并推送。独立安装的本地副本需要另行同步。
- 歌曲、歌词、成片和渲染缓存留在各自的创作项目中。保留随技能分发的第三方素材与代码许可。

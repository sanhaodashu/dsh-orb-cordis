# Changelog

本仓库是 [mini-yifan/dsh-orb-cordis](https://github.com/mini-yifan/dsh-orb-cordis) 的 fork，本文件只记录 fork 分支上的改动。
完整说明见 [docs/25-v0.3.4-experience-upgrade.md](docs/25-v0.3.4-experience-upgrade.md)。

## feat/orb-v0.3.4-upgrade — 2026-12-17

基于 `plugin-v0.3.4`（`aaaa52f`），15 个文件，+708 / −40。

### Added

- 语音状态提示条 `#voice-guide`：面板上用一句话说明现在能不能说、该说什么（中英双语）。
- 语音「新开对话」固定口令：`newChatKeyword`（默认「新开对话」）/ `newChatPhrases`，说出即新开对话窗口，不走大模型。
- 执行中唤醒词可打断：`isWakeWord` / `wakeRemainder`，说完唤醒词后的话作为新指令。

### Changed

- Agent 执行中也能「新建对话」：先停当前轮，再开一个空白会话（`newSession(force)` 链路）。
- 语音设置新增「新开对话口令」「其它新开对话口令」两个输入项。

### Tests

- 新增 / 更新 `shell-render`、`runtime`、`voice`、`dismiss` 四个测试文件。
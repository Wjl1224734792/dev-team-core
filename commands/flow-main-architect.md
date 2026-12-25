---
description: "工作流模式 B：主代理兼架构师（需求+决策+规划），不派 architect；实现前评审与终审仍外派，保持独立评审"
argument-hint: "[可选：本次任务卡/CR 路径]"
---
用户显式调用了工作流模式 B（主代理兼架构师）。本会话后续按 project-lifecycle 七步闭环执行，层归属显式声明如下：

**本会话层归属**
- 需求 + 决策 + 规划：主代理一人承担——贴用户问范围、写任务卡/CR、冻结 AC 与拍板，并自行产出影响面 / 任务 DAG / 文件所有权 / 必读清单 / 每切片门禁声明；按 `project-lifecycle/references/layers.md` §3 在 CR/ADR 显式写「作者即拍板者、作者即规划者」。**不派 `architect`**。
- 实现前评审门：仍派 `plan-critic` 用一份 `kind=pre` 评审覆盖「口径可否冻结 + 方案可否批准」（1.11+ 推荐；兼容拆分 `kind=docs` / `kind=plan`）——规划作者与评审者必须不同上下文，**不把评审收归主代理**；轻量形状记录，`approved` / `blocking=0` 才进 `doing`（1.10+ 未通过 `E-CR-PRE-BLOCK`）。**串行闸门**：`plan-critic` 返回 `approved` 且 `blocking=0` 前不派任何实现单（含 general-purpose 兜底）；在途 ≠ 不可用。
- 执行：`backend-dev` / `frontend-dev` / `h5-dev`，按主代理自己定写的白名单派单。
- 验证：`qa-engineer` 独立复跑门禁 + AC 逐条取证；有 UI 改动加 `browser-tester`。
- 终审：`reviewer`（`kind=change`），未决 `blocking=0` 且按风险分档收敛（默认最近一轮无新增 blocking；高风险信号要求连续两轮含首轮无新增，见 `layers.md` §5.3）；只判已冻结 AC / 契约 / 判别证据 / blocking 计数，不重判 AC 可测性（1.11+）。
- 治理 / 落档：`docs-governor` + 主代理同步 AGENTS wiki（总图 / 功能表 / 数据资产表）。

**适用条件**：S/M 级、单模块、改动点已明确到文件，或 `architect` 模型不可用 / 能力不足时。M/L 跨 2+ 模块、要并行派单或多个方案需拍板时，改用 `/flow-standard`（架构师外包的独立视角值得那一次派单）。

**执行顺序**
1. 受理 → 勘察 → 立约：产出可判定 AC（project-lifecycle 1.7+ 逐条标 `auto/gate/manual`，可机测默认机测）、非目标、边界、风险与验证计划；勘察按 `skills/dev-team/SKILL.md` §3.2 分流——已知位置定点读，位置未知 / 跨模块 / 预计读 >5 个文件先派 `Explore`，只回灌文件锚点与调用链；动口径文档先过就绪门（声明范围 → 机检 → 独立评审 → 收据），没收据不进实现；分期文档（1.8+）先按 `ROADMAP.md` 阶段与 `prd/` / `frd/` 指针声明本次范围。写 CR 时声明 `docs` 联动（无联动 `none` + `docsReason`；`affects=spec` 不得 `none`；1.10+），bug 记 `repro`；删旧条文前实跑最小违规样例确认检查会红并把被删条文 / 承接检查记入 CR（1.9+）。
2. 主代理以冻结的任务卡为输入，读代码出影响面 / DAG / 文件所有权 / 必读清单 / 每切片门禁声明；大范围定位先派 `Explore`，不自己通读，Explore 只给锚点、方案仍由主代理产出；需要拍板时给 ≥2 个可执行选项 + 影响面 + 推荐，自己不替用户/决策层拍板。
3. `plan-critic` 做实现前评审（不通过由主代理重切后再送审，**不得自审自批**）：**串行闸门**——派 `plan-critic` 后等待返回，`approved` 且 `blocking=0` 前不派第 4 步任何实现单（含 general-purpose 兜底），等待期只可派 `Explore` / 跑机检 / 准备派单文本（不发出）；抢跑作废并重新过闸；口径部分判跨文档数字与口径、FR↔FP 追溯、AC 可测且覆盖 FR（**唯一一次判 AC 可测性**）、契约与 schema、逐页布局、黄金集数字边界、`na` 理由、运行链路同批更新；方案部分判切片独立可验收、文件所有权无隐性共享、契约影响面、风险与回滚；空壳 / 占位、门禁声明与 `backlog --conflicts` 预警交机检，评审不重复判；可执行契约（1.7+ / 1.9+）审 AC 分类、追溯、门禁反例、删除桶 / 删前验证与 `manual` 理由；使用轻量形状评审记录（结论 + 需拍板项 + blocking findings + 机读块，1.11+）。
4. 闸门通过后按写白名单派实现单：每片带 AC + 文件白名单 + 必读 + 报告落盘路径（M/L 或跨 2+ 模块附前置门：评审记录路径 + `status=approved` / `blocking=0` / `head`）；实现代理内环自跑 lint / typecheck / 定向单测（能红先则红先），可执行契约（1.7+ / 1.9+）按 AC 类型落 `@ac AC-###` 标记与新门禁正反例、删旧条文删原文并验证检查会红（`manual` 不得以「没有现成插件」为理由）；bug 交付带 `repro` / `red` / `green`（1.10+）；收尾跑 `spec-check` / `guard-naming`（如适用），团队 / 平台统一 `--strict` 时按仓库统一命令集（1.12+），机械问题不留评审。
5. 证据齐全才进评审：主代理验收证据但不出评审结论；**作者 ≠ 审查者**。
6. `reviewer` 终审：只判已冻结 AC / 已冻结契约 / 判别证据 / blocking 计数（1.11+ 不重判 AC 可测性）；OCR 工作包每轮只生成一份、逐条 100% 覆盖；OCR 输出是 claim 须逐条核实后再分级（1.7+）；预审扫描不占轮次并并入评审者记录，独立来源（native 或全新独立上下文 delegation）经核实写入评审记录并承担 blocking 判定才计一轮，同上下文 delegation 不算独立轮次（1.11+）；R2 只复核上轮 findings 处置 + 改动 hunk + 判别证据；non-blocking 当场记账；收口按风险分档（默认最近一轮无新增；高风险信号连续两轮含首轮，`layers.md` §5.3）；连续三轮新增 blocking 停补丁、CR 回 `blocked` 并写 `blocked_by`，转设计层裁决——此时由主代理重切方案并再送 `plan-critic`（比模式 A 少一个独立重切视角，须在 CR 记录；重开后回 `doing` 并写原因）。评审记录机读块写 `kind=change` 与 `head`（1.10+，与 CR `head` 一致）。
7. 落档交接：CR 置 `done` 且证据非空；核对 CR `docs` / `docsReason` / `head` / bug `repro`·`red`·`green`（1.10+）；`docs-governor` 同步版本 / 索引 / 文档门禁（`docs-gate check` G12 新码、`docs-ready check` / `approve`；1.11+ `approve` 只接受 `kind=docs|pre`；1.12+ `W-TRACE-OFF` advisory 与统一 `--strict`）；涉及跨层调用 / 事件 / 状态 / 事务边界时（project-lifecycle 1.6+），受影响运行链路同批更新；分期文档（1.8+）同步 `ROADMAP.md` / `prd/` / `frd/` / 架构骨架与模板新列（1.7+ / 1.10+ / 1.11+）；交接块自包含。

**不可放宽**：执行与审查必须不同上下文；完成必须有最后一次改动后的复跑证据（命令 + exit code + 关键输出）；S 级改动自办 + 复跑门禁，不派全套角色。

**跨形态并发（1.10+）**：若同一仓库同时被本地主代理 + 子代理与平台 LOOP / 聊天式主控改动，按 `host-adapters.md` §6——两边同一份 CR / 评审台账、技能版本钉在仓库内、CR `owner` 写执行体、共享热点串行、两边统一 `--strict`（1.12+）。

细则以已安装 `dev-team-core` 的 `skills/dev-team/SKILL.md` 与 `project-lifecycle/references/layers.md` 为准，本指令只声明模式与层归属，不复述规则正文。

本次附带信息：$ARGUMENTS

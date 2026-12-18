---
description: "工作流模式 A：主代理承担需求+决策，架构师外包；方案审、执行、验证、终审、落档按 dev-team 名册派单"
argument-hint: "[可选：本次任务卡/CR 路径]"
---
用户显式调用了工作流模式 A（架构师外包）。本会话后续按 project-lifecycle 七步闭环执行，层归属显式声明如下：

**本会话层归属**
- 需求 + 决策：主代理承担——贴用户问范围、写任务卡/CR、冻结 AC 与拍板；按 `project-lifecycle/references/layers.md` §3 在 CR/ADR 写「作者即拍板者」。
- 规划：派 `architect`（**M/L 或跨 2+ 模块才派**；S 级和改动点已明确到文件的单模块不派，由主代理直接写任务卡并声明兼规划）。
- 方案批准门：M/L 派 `plan-critic`，不通过不进实现；拍板权归主代理/用户。
- 执行：`backend-dev` / `frontend-dev` / `h5-dev`，按 architect 的写白名单派单。
- 验证：`qa-engineer` 独立复跑门禁 + AC 逐条取证；有 UI 改动加 `browser-tester`。
- 终审：`reviewer`，`blocking=0` 且最近连续两轮无新增 blocking 才 `done`。
- 治理 / 落档：`docs-governor` + 主代理同步 AGENTS wiki（总图 / 功能表 / 数据资产表）。

**执行顺序**
1. 受理 → 勘察 → 立约：产出可判定 AC（project-lifecycle 1.7+ 逐条标 `auto/gate/manual`，可机测默认机测）、非目标、边界、风险与验证计划；勘察按 `skills/dev-team/SKILL.md` §3.2 分流——已知位置定点读，位置未知 / 跨模块 / 预计读 >5 个文件先派 `Explore`，只回灌文件锚点与调用链；动口径文档先过就绪门（声明范围 → 机检 → 独立评审 → 收据），没收据不进实现；分期文档（1.8+）先按 `ROADMAP.md` 阶段与 `prd/` / `frd/` 指针声明本次范围。
2. 规格冻结后再派 architect：派单只给任务卡 + 必读指针，不贴整份规范；共享区域 / 契约面不清楚时先派 `Explore` 摸边界，把锚点随派单给 architect；产物为影响面 / DAG / 文件所有权 / 必读清单 / 每切片门禁声明；**架构师不拍板**，只给选项 + 影响面 + 推荐。
3. `plan-critic` 审方案：AC 可测性 / 切片独立性 / 所有权四类冲突 / 契约影响面 / 风险回滚 / 门禁声明；不通过回 architect 重切，不用 reviewer 兼做。
4. 按写白名单派实现单：每片带 AC + 文件白名单 + 必读 + 报告落盘路径；实现代理内环自跑 lint / typecheck / 定向单测（能红先则红先），可执行契约（1.7+）按 AC 类型落 `@ac AC-###` 标记与新门禁正反例，收尾跑 `spec-check` / `guard-naming`（如适用），机械问题不留评审。
5. 证据齐全才进评审：主代理验收证据但不出评审结论；**作者 ≠ 审查者**。
6. `reviewer` 终审：OCR 工作包每轮只生成一份、逐条 100% 覆盖；OCR 输出是 claim 须逐条核实后再分级（1.7+，同上下文 delegation 不算独立轮次）；non-blocking 当场记账；连续三轮新增 blocking 停补丁、转设计裁决。
7. 落档交接：CR 置 `done` 且证据非空，版本 / 索引 / 文档门禁同步；涉及跨层调用 / 事件 / 状态 / 事务边界时（project-lifecycle 1.6+），受影响运行链路同批更新；分期文档（1.8+）同步 `ROADMAP.md` / `prd/` / `frd/` / 架构骨架与模板新列（1.7+）；交接块自包含。

**不可放宽**：执行与审查必须不同上下文；完成必须有最后一次改动后的复跑证据（命令 + exit code + 关键输出）；S 级改动自办 + 复跑门禁，不派全套角色。

细则以已安装 `dev-team-core` 的 `skills/dev-team/SKILL.md` 与 `project-lifecycle/references/layers.md` 为准，本指令只声明模式与层归属，不复述规则正文。

本次附带信息：$ARGUMENTS

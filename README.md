# dev-team-core

**v1.8.0** · 通用开发团队子代理集 + 派单/评审节奏/兜底手册。**不绑定任何具体项目**：命令、红线、目录结构都从被服务仓库的 `AGENTS.md` / `CONTRIBUTING` / 包脚本里读。本版在 1.7.0 对齐 **project-lifecycle 1.12.0** 的基础上，新增**兜底与闸门纪律**：**在途 ≠ 不可用**（同一角色同一任务只允许 1 个在途，不得因耗时长提前另派 general-purpose 兜底）、**实现前评审串行闸门**（`plan-critic` 返回 `approved` 且 `blocking=0` 前不派任何实现单，含兜底；抢跑作废）、**宿主子代理只有一层不能嵌套**（`Explore` 统一由主代理派）。仍包含：**实现前评审合并 `kind=pre` 与判据归位**、**轮次按风险分档收敛 / 复审收窄**、**可执行契约删除桶与删前验证**、**宿主形态适配与跨形态并发**（host-adapters）、**CR `docs` / `head` 指纹与 bug `repro`/`red`/`green` 证据**、**`W-TRACE-OFF` 与统一 `--strict`**、外部 AI 评审（OCR）claim 核实、人类协作 / 多分支边界、分期文档（`ROADMAP.md`、`prd/`、`frd/`、架构骨架、命名守卫）、运行链路（动态视图）组织分工与就绪收据语义、**Explore 勘察分流**、**advisor 顾问咨询**（只读第二意见，主代理自主判断何时咨询，不进强制流程、不占评审轮次）。

## 装了什么

- `agents/` 10 个角色（各自独立 agent 文件）：`architect`、`plan-critic`、`backend-dev`、`frontend-dev`、`h5-dev`、`qa-engineer`、`reviewer`、`browser-tester`、`docs-governor`、`advisor`
- **不设 PM 子代理**：需求 / 决策层由主代理承担（贴用户问范围、写任务卡/CR、冻结 AC 与拍板），按 project-lifecycle `layers.md` §3 显式声明「作者即拍板者」；规划层仍可派 `architect`。
- **方案评审与实现终审拆成两个独立子代理**：`plan-critic` 在实现前做实现前评审（1.11+ 推荐一份 `kind=pre` 同时覆盖口径冻结与方案批准，兼容拆分 `kind=docs` / `kind=plan`；**AC 可测性只在此处判一次**）；`reviewer` 只在实现后做 `kind=change` 终审（只判已冻结 AC / 契约 / 判别证据 / blocking 计数，不再重判 AC 可测性）。两者可分别配模型与上下文。
- **advisor 是咨询型角色，不走派单流程**：主代理在重大决策前、同一问题反复失败时、交付声明前**自主判断**是否咨询；只读给结构化建议，不顶替 `plan-critic` / `reviewer`、不占评审轮次（细则见 `skills/dev-team/SKILL.md` §3.3）。模型不写死在角色卡里，装好后到 **设置 → 子代理 → advisor → 模型** 自行配置，建议配全队最强的模型。
- `skills/dev-team/` 派单手册：名册与模型矩阵、派单模板、四条不变量、**实现内环 / 审查外环 / R1–R3 评审节奏（风险分档收敛、复审收窄、OCR 预审不占轮次与 claim 核实）**、**兜底纪律（在途 ≠ 不可用 / 同一角色同一任务单在途 / 不得提前另派兜底）与实现前评审串行闸门**，以及**专用角色不可用时用 `general-purpose` 兜底**的规则与内置外援 `Explore` 的使用边界（子代理不能嵌套，`Explore` 由主代理派）
- **可执行契约（1.7+，1.9+ 补强）**：`plan-critic` 在实现前审 AC 的 `auto/gate/manual` 分类、追溯方式与门禁反例；实现代理按 AC 类型取证并加 `@ac AC-###` 标记、新门禁同批补正反例；可靠性按「代码 / 类型 → 静态分析 → 自动化测试 → 运行时 → 反馈闭环 → `manual`」下沉；已被代码 / 类型 / 检查承载的旧条文删原文、检查旁不留复述（CI-only 门禁至多留一句指针），`manual` 不得以「没有现成插件」为理由；删条文前先实跑最小违规样例确认检查会红，并把被删条文与承接检查记入 CR。`qa-engineer` 独立核验 `spec-check` / `guard-naming` / 反例 / `manual` 理由 / 删前验证证据；`reviewer` 复核契约覆盖与证据。
- **外部 AI 评审（OCR，1.7+，1.11+ 轮次口径）**：OCR 只做选文件 / 匹配规则 / 出候选 finding，**输出是 claim**，须由 `reviewer` 逐条核实（reproduced / uncertain / refuted）后按 `project-lifecycle/references/layers.md §5.1` 六条判据分级，并记录来源列（`ocr-native` / `ocr-delegate` / `human` / `agent`）。**预审扫描**不产出评审记录、不判 blocking、不占轮次，结果并入评审者记录；作为**独立评审来源**（native 独立进程 / 模型，或全新独立上下文的 delegation）经核实写入评审记录并承担 blocking 判定时才计为一轮；同上下文 delegation 只是自查。无 `ocr` / key / 网络 / 独立上下文时按 `ai-code-review.md` 降级，不得假装跑过。
- **评审轮次精简（1.11+）**：默认收口 = 未决 `blocking=0` 且**最近一轮无新增 blocking**；命中高风险信号（数据迁移 / 权限 / 资金 / 不可逆操作；跨 2+ 模块契约变更；本轮 finding ≥ 5；`affects=spec` 且 `size=L`）仍要求**最近连续两轮（含首轮）无新增 blocking**。R2 复审只复核「上轮 findings 处置 + 本次改动 hunk + 判别证据」，不重新通读全量；实现前评审记录用轻量形状（结论 + 需拍板项 + blocking findings + 机读块）。`docs-ready approve` 只接受 `kind ∈ {docs, pre}`。连续 3 轮新增 blocking 走升级阀（CR 回 `blocked`，开 ADR / 重开 spec）。
- **义务工件化与宿主形态（1.10+）**：CR 支持 `docs` / `docsReason`（同批更新的阶段文档，无联动写 `none` + 理由）、`head`（提交 sha 指纹）、bug 的 `repro` / `red` / `green`；评审记录机读块带 `kind` / `head`，与 CR 的 `head` 比对（`E-CR-REVIEW-HEAD`；单边缺失 `W-CR-HEAD-PARTIAL`，M/L `done` 双方缺失 `W-CR-HEAD-MISSING`）。`project-lifecycle/references/host-adapters.md` 定义四种宿主形态（单代理 / 主代理+子代理 / 平台 LOOP / 聊天式主控）× 九张义务卡的绑定、节点契约模板（失败去向写目标义务 + 重跑输入；「是否消耗评审轮次」只认独立审查节点产出评审记录并承担 blocking 判定）、LOOP / 聊天式路径硬约束与跨形态并发（技能版本钉在仓库、`owner` 写执行体、共享热点串行、统一 `--strict`）。
- **人类协作边界（1.7+）**：`team-workflow.md` 讲人类团队分工、多分支并行与合并（一 CR 一分支、短分支早合、main 常绿、冲突处置）；它不是多代理编排。本插件只管多代理组织，主代理在团队场景按需引用 `team-workflow.md`，两者不要混用。
- **分期文档（1.8+）**：`ROADMAP.md` + `docs/01-需求/prd/`、`frd/` + `docs/02-架构/架构骨架.md`；`architect` / `plan-critic` 在影响面里核对阶段归属、FR/FP 跨期全局唯一、跨期依赖与每期架构腐化检查；`docs-governor` 落位并同步 `docs-state` 递归扫描、模板 24 与 `guard-naming` 分期命名识别。
- **文档就绪与追溯（1.12+）**：`docTier=3` 但未启用 `.agents/docs.config.json` 的 `traceability.enabled` 时，`docs-ready check` 给 `W-TRACE-OFF` advisory（不阻断、不随 `--strict` 升级）；`doc-init --tier 3 --write` 提示启用该配置（不自动写配置）。团队 / 平台接入统一对同一仓库加 `--strict`（`docs-gate.mjs <root> --strict`、`docs-ready.mjs <root> check --strict`），本地可选 `pre-commit` / `pre-push` hook 复跑同一组命令（不新增 CI 配置）。
- **运行链路（动态视图）纳入交付**：跨层调用 / 事件 / 状态 / 事务边界变更时，`architect` / `plan-critic` 在影响面里点名受影响场景，实现代理报告文件锚点，`docs-governor` 同批更新 `docs/02-架构/运行链路/<域>.md`，`reviewer` 在 D 文档通道复核。运行链路是派生活文档，不进口径指纹、不触发就绪收据失效。

## 安装（一次性，用户级 = 全局生效）

1. 打开 **插件市场 → 添加 → 添加插件市场**
2. 粘贴市场根目录：`E:\CodeStore\plugins`（不是本插件子目录）
3. **个人 → 开发团队（通用角色）→ 安装**

> Windows 注意：市场根目录里若含其他插件的符号链接，刷新会报 `EPERM: symlink`。本机 `E:\CodeStore\plugins` 因 `dev-team/` 等目录存在该问题，刷新会失败；建议改用只含 `dev-team-core/` 和 `marketplace.json` 的干净目录作为市场根，或按主代理的手工同步步骤更新缓存。

装好后在任意工作区可用；已装插件可在 **设置 → 插件** 管理。

## 改模型

**设置 → 子代理 → 选中角色 → 模型**，逐角色配置并持久化到 `plugin:dev-team-core@<市场>:<角色>`，换会话/换项目都保留。
frontmatter 里的 `model` / `thoughtLevel` 只是开箱默认值，**设置里的选择覆盖默认**。

按角色的能力要求（完整矩阵见 `skills/dev-team/SKILL.md` §1）：

- `architect` / `plan-critic` / `reviewer`——强推理；
- `advisor`——强推理，**建议配全队最强的模型**：顾问的价值在关键节点换更强的模型给第二意见，按需咨询、次数少但单次质量要求高；
- `backend-dev` / `frontend-dev` / `h5-dev`——强编码；
- `qa-engineer`——强分析；
- `docs-governor`——快模型即可；
- `browser-tester` 必须用**能读图**的模型（它要看截图），换模型时别选纯文本模型。

- 编辑源码后需 **市场源 → 刷新该市场 → 插件详情 → 更新**，再新开会话；源码改动不是热重载。

## 用法定位：主代理是 Tech Lead

派单时主代理只做**调度指挥**——拆切片、派单、验收、登记，**不亲自实现**；实现与审查由角色代理执行。审查节奏（实现内环自查 → 证据齐全才进评审 → 实现前评审 `kind=pre`（AC 可测性唯一一次）→ 实现后 R1 全量一份记录 / R2 定向复核（上轮 findings + 改动 hunk + 判别证据）/ R3 罕见 → 风险分档收敛，OCR 预审并入评审者记录）见 `skills/dev-team/SKILL.md` §4。**实现前评审是串行闸门**：派 `plan-critic` 后必须等待返回，`approved` 且 `blocking=0` 前不派任何实现单（含 general-purpose 兜底）；等待期只可派 `Explore`、跑机检、准备派单文本。

**勘察分流**：已知位置 1–3 次定点读取自己查；位置未知 / 跨模块 / 预计读 >5 个文件先派 `Explore`，只把文件锚点与调用链回灌给 `architect` 或实现代理，不把整片代码塞进主上下文。宿主子代理只有一层、不能嵌套派发，`Explore` 统一由主代理派（只读角色需要补勘察时在报告里列勘察请求）。细则见 `skills/dev-team/SKILL.md` §3.2。

**人类团队与多分支（1.7+）**：单人/团队分工、分支模型、合并顺序与冲突处置见 `team-workflow.md`（project-lifecycle 1.7+）；这是人类协作流程，不是多代理编排，与本插件的派单名册不要混用。

**宿主形态与跨形态并发（1.10+）**：本插件是「主代理 + 子代理」形态（兜底时退化为单代理）；平台 LOOP / 聊天式主控的义务绑定、节点契约与硬约束见 `host-adapters.md` §1–§3，跨形态并发见 §6——同一仓库同时被本地与平台改动时，两边同一套 CR / 评审台账、技能版本钉在仓库内、CR `owner` 写执行体（如 `local` / `loop`）、共享热点串行、两边统一 `--strict`（1.12+）。

## 兜底（重要）

**在途 ≠ 不可用**：同一角色、同一任务同时只允许 1 个在途调用（专用角色与 `general-purpose` 兜底互斥）。角色跑得久、没回消息、还在读文件 / 思考，都是正常在途，**不得**再派同角色或 `general-purpose` 兜底重做；不设「超时即兜底」，只有宿主明确报告任务终止 / 失败且确认无产出才进入兜底判定。

任何角色**不可用**（未安装 / 被禁用 / 报 `Agent type 'x' not found` / 宿主无子代理 / 派发调用本身连续失败 / 同一角色连续 2 次**已结束**的环境失败）时：

- 主代理改用 **`general-purpose`**，把该角色的义务要点内联进派单，文件白名单与 AC 不变；
- 交付说明里标注「以 general-purpose 兜底执行 <角色>」，并记下触发的不可用信号（错误信息 / 结束状态）；
- 原专用角色之后返回时，以专用角色产物为准，兜底产物作废并在交付说明 / CR 记一笔，**不双份采用**；
- **门禁、红先测试、AC 取证、独立评审都不降级**；只有一个上下文时如实写「未独立评审（单上下文）」。

内置外援 **`Explore`** 可用于只读仓库勘察与大范围搜索：不写文件、不是评审权威、不计入名册。宿主子代理只有一层、不能嵌套，`Explore` 统一由主代理派。何时该派、何时自己查、怎么派见 `skills/dev-team/SKILL.md` §3.2。

## 与 project-lifecycle 的关系

两者分工明确、互不越界：

- **project-lifecycle** 定义**流程**——七阶段推进、各层义务卡、完成定义、评审收敛判据、可执行契约、分期开发、宿主形态适配与人类协作流程；
- **dev-team-core**（本插件）只定义**组织**——角色名册、派单、交接、兜底与评审节奏的调度。

**对齐版本**：本插件按 project-lifecycle **1.12.0** 的义务卡同步——CR、M/L 评审门禁、运行链路（动态视图）与就绪收据语义（1.6+），可执行契约 / 外部 AI 评审 / team-workflow 边界（1.7+），分期文档与命名守卫（1.8+），可执行契约删除桶 / `manual` 正当性 / 删前验证（1.9+），义务工件化（CR `docs` / `head` / bug 红绿）与宿主形态适配（1.10+），实现前评审 `kind=pre` / 判据归位 / 风险分档收敛 / 复审收窄 / 评审记录轻量形状（1.11+），`W-TRACE-OFF` advisory 与团队 / 平台统一 `--strict`（1.12+）；插件只放指针，规则正文以技能为准。目标仓库装的版本较低时按对应门控降级执行：低于 **1.6** 不启用运行链路条款；低于 **1.7** 不强制 `auto/gate/manual`、`spec-check`、`@ac` 与外部 AI 评审接线；低于 **1.8** 不强制 `ROADMAP.md` / `prd/` / `frd/` / 架构骨架与分期命名识别；低于 **1.9** 不强制删前验证与 `manual` 非「无插件」理由；低于 **1.10** 不强制 CR `docs` / `head` / bug 红绿证据与评审 `head` 指纹；低于 **1.11** 不强制 `kind=pre`、风险分档收敛与判据归位；低于 **1.12** 不要求 `W-TRACE-OFF` 提示与统一 `--strict`——按该仓库既有文档结构执行。

**运行链路的组织分工**：`architect` / `plan-critic` 在影响面里列出受影响的运行链路场景；实现代理在交付报告里给文件锚点；`docs-governor` 同批更新并核对锚点 / 失败分支；`reviewer` 在 D 文档通道复核（`docs-seven-phase.md` §5 第 ⑨ 项）。运行链路是派生活文档，不进口径指纹、不触发就绪收据失效；把它写成第二份契约（抄字段 / 规则）算反模式。

**可执行契约的组织分工（1.7+ / 1.9+）**：`plan-critic` 在实现前评审审 AC 分类（`auto/gate/manual`）、追溯方式、门禁反例，以及 1.9+ 的可靠性下沉顺序、删除桶（已承载条文删原文、检查旁不复述）、`manual` 的「现有工具拦不住」具体理由与删前实跑红样计划；实现代理按类型取证并加 `@ac AC-###` 标记、新门禁同批补正反例、删旧条文前确认检查会红并把被删条文与承接检查记入 CR；`qa-engineer` 独立核验 `spec-check` / `guard-naming` / 反例 / `manual` 理由 / 删前验证证据；`reviewer` 复核契约覆盖与证据；`docs-governor` 同步 TEST-PLAN / CHANGE-RECORD / FRD / REVIEW-RECORD 的验证方式与来源列。

**外部 AI 评审（OCR）的组织分工（1.7+ / 1.11+）**：OCR 只做文件/规则选择与候选 finding；输出是 claim，须由 `reviewer` 逐条核实（reproduced / uncertain / refuted）后按 `project-lifecycle/references/layers.md §5.1` 六条判据分级，写入 REVIEW-RECORD 并标来源列（`ocr-native` / `ocr-delegate` / `human` / `agent`）。预审扫描不产出评审记录、不判 blocking、不占轮次，结果并入评审者记录；native 模式或全新独立上下文 delegation 作为独立评审来源经核实写入评审记录并承担 blocking 判定时计为一轮；同上下文 delegation 只是自查。无 `ocr` / key / 网络 / 独立上下文时按 `ai-code-review.md` 降级，不得假装跑过。

**评审模型精简的组织分工（1.11+）**：`plan-critic` 一份 `kind=pre` 评审记录覆盖「口径可否冻结 + 方案可否批准」，采用轻量形状（结论 + 需拍板项 + blocking findings + 机读块）；口径部分判跨文档数字与口径、FR↔FP 追溯、AC 可测且覆盖 FR（**唯一一次判 AC 可测性**）、契约与 schema、逐页布局、黄金集数字边界、`na` 理由、运行链路同批更新；方案部分判切片独立可验收、文件所有权、契约影响面、风险与回滚；空壳 / 占位、门禁声明与 `backlog --conflicts` 预警交机检，评审不重复判。`reviewer` 终审（`kind=change`）只判实现是否满足已冻结 AC、是否破坏已冻结契约、判别证据是否齐全与 blocking 计数，不再重判 AC 可测性。默认收口 = 未决 `blocking=0` 且最近一轮无新增 blocking；高风险信号需最近连续两轮（含首轮）无新增；R2 只复核上轮 findings 处置 + 改动 hunk + 判别证据；连续 3 轮新增 blocking 回 `blocked` 并转设计层 / 开 ADR。

**义务工件与宿主形态的分工（1.10+）**：主代理 / 需求决策层写 CR 与冻结 AC；`docs-governor` 同步 CR 的 `docs` / `docsReason` / `head` / bug `repro` / `red` / `green` 与评审记录 `head` / `kind`、模板与索引，并复跑 `docs-gate check`（G12 新码默认 warning、`--strict` 升 error；`E-CR-DOCS-SPEC` / `E-CR-PRE-BLOCK` / `E-CR-REVIEW-HEAD` 始终 error）；`plan-critic` 在实现前确认 M/L 已有通过（`approved` / `blocking=0`）的 `kind=pre|plan` 记录；`reviewer` 在终审机读块写覆盖的 `head`；实现代理为 bug 修复提供 `repro` / `red` / `green` 证据。多形态并发时按 `host-adapters.md` §6：同一份 CR / 评审台账、技能版本钉在仓库、`owner` 写执行体、共享热点串行。

**文档就绪与统一门禁的分工（1.12+）**：`docs-governor` 在 `docTier=3` 但未启用 `traceability.enabled` 时复跑 `docs-ready check` 会看到 `W-TRACE-OFF` advisory（不阻断、不随 `--strict` 升级），`doc-init --tier 3 --write` 只提示启用、不自动写配置；团队 / 平台场景下所有角色按仓库统一命令口径带 `--strict`（`docs-gate.mjs <root> --strict`、`docs-ready.mjs <root> check --strict`），本地可选 `pre-commit` / `pre-push` hook 复跑同一组命令（不新增 CI 配置）。

**人类协作与多分支（1.7+）**：`team-workflow.md` 讲人类团队分工、多分支并行与合并（一 CR 一分支、短分支早合、main 常绿、冲突处置）；它不是多代理编排。主代理在团队场景按需引用；本插件不因此新增角色。

**分期文档的组织分工（1.8+）**：`ROADMAP.md` + `docs/01-需求/prd/`、`frd/` + `docs/02-架构/架构骨架.md` 属于口径类活文档。`architect` / `plan-critic` 在影响面中核对阶段归属、FR/FP 跨期全局唯一、跨期依赖与每期架构腐化检查；`docs-governor` 负责落位、`docs-state` 递归扫描 `01-需求`、模板 24 同步与 `guard-naming` 分期命名识别。

> project-lifecycle 由 `agent-engineering-skills` 技能包投放：`npx agent-engineering-skills --dest <仓库>`（项目级）或 `--user`（用户级）；本插件不复制其正文。

**冲突优先级**：被服务仓库 `AGENTS.md` / `.agents/rules/` ＞ `project-lifecycle` ＞ dev-team-core。被服务仓库装有 `project-lifecycle` 技能时，各角色按其 `references/layers.md` §2 的义务卡执行；没装也能用，角色卡本身已包含职责边界与交接纪律。

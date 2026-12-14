# dev-team-core

**v1.5.0** · 通用开发团队子代理集 + 派单/评审节奏/兜底手册。**不绑定任何具体项目**：命令、红线、目录结构都从被服务仓库的 `AGENTS.md` / `CONTRIBUTING` / 包脚本里读。本版对齐 **project-lifecycle 1.6.0**：新增运行链路（动态视图）的组织分工与就绪收据语义；并补 **Explore 勘察分流**（大范围只读检索先派 Explore）；v1.5.0 新增 **advisor 顾问咨询**（只读第二意见，主代理自主判断何时咨询，不进强制流程、不占评审轮次）。

## 装了什么

- `agents/` 10 个角色（各自独立 agent 文件）：`architect`、`plan-critic`、`backend-dev`、`frontend-dev`、`h5-dev`、`qa-engineer`、`reviewer`、`browser-tester`、`docs-governor`、`advisor`
- **不设 PM 子代理**：需求 / 决策层由主代理承担（贴用户问范围、写任务卡/CR、冻结 AC 与拍板），按 project-lifecycle `layers.md` §3 显式声明「作者即拍板者」；规划层仍可派 `architect`。
- **方案评审与实现终审拆成两个独立子代理**：`plan-critic` 在实现前审方案/AC/DAG/所有权/风险；`reviewer` 只在实现后审 diff。两者可分别配模型与上下文。
- **advisor 是咨询型角色，不走派单流程**：主代理在重大决策前、同一问题反复失败时、交付声明前**自主判断**是否咨询；只读给结构化建议，不顶替 `plan-critic` / `reviewer`、不占评审轮次（细则见 `skills/dev-team/SKILL.md` §3.3）。模型不写死在角色卡里，装好后到 **设置 → 子代理 → advisor → 模型** 自行配置，建议配全队最强的模型。
- `skills/dev-team/` 派单手册：名册与模型矩阵、派单模板、四条不变量、**实现内环 / 审查外环 / R1–R3 评审节奏与 OCR 委托**，以及**专用角色不可用时用 `general-purpose` 兜底**的规则与内置外援 `Explore` 的使用边界（MiniMax 侧对应 `worker` / `verifier` / `explore`，见下文）
- **运行链路（动态视图）纳入交付**：跨层调用 / 事件 / 状态 / 事务边界变更时，`architect` / `plan-critic` 在影响面里点名受影响场景，实现代理报告文件锚点，`docs-governor` 同批更新 `docs/02-架构/运行链路/<域>.md`，`reviewer` 在 D 文档通道复核。运行链路是派生活文档，不进口径指纹、不触发就绪收据失效。

> **两个宿主形态**：仓库根（`agents/` + `skills/dev-team/` + `.zcode-plugin/`）是 **ZCode** 侧插件包；**MiniMax Code** 侧不用插件形态，走**用户级自定义子代理**（`~/.minimax/agents/<角色>/agent.md`）+ 用户级派单手册（`~/.minimax/skills/dev-team/SKILL.md`）。角色正文与职责边界一致，差异只在宿主契约与内置代理名——MiniMax 侧没有 `general-purpose` / `Explore`，兜底改为内置 `worker`（实现类）与 `verifier`（审查类），只读勘察仍由内置 `explore` 承担。

## 安装（一次性，用户级 = 全局生效）

1. 打开 **插件市场 → 添加 → 添加插件市场**
2. 粘贴市场根目录：`E:\CodeStore\plugins`（不是本插件子目录）
3. **个人 → 开发团队（通用角色）→ 安装**

> Windows 注意：市场根目录里若含其他插件的符号链接，刷新会报 `EPERM: symlink`。本机 `E:\CodeStore\plugins` 因 `dev-team/` 等目录存在该问题，刷新会失败；建议改用只含 `dev-team-core/` 和 `marketplace.json` 的干净目录作为市场根，或按主代理的手工同步步骤更新缓存。

装好后在任意工作区可用；已装插件可在 **设置 → 插件** 管理。

## 改模型

**设置 → 子代理 → 选中角色 → 模型**，逐角色配置并持久化到 `plugin:dev-team-core@<market>:<角色>`，换会话/换项目都保留。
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

派单时主代理只做**调度指挥**——拆切片、派单、验收、登记，**不亲自实现**；实现与审查由角色代理执行。审查节奏（实现内环自查 → 证据齐全才进评审 → R1 全量一份记录 / R2 定向复核 / R3 罕见，OCR 每轮只出一份工作包）见 `skills/dev-team/SKILL.md` §4。

**勘察分流**：已知位置 1–3 次定点读取自己查；位置未知 / 跨模块 / 预计读 >5 个文件先派 `Explore`，只把文件锚点与调用链回灌给 `architect` 或实现代理，不把整片代码塞进主上下文。细则见 `skills/dev-team/SKILL.md` §3.2。

## 兜底（重要）

任何角色不可用（未安装 / 被禁用 / 报 `Agent type 'x' not found` / 宿主无子代理）时：

- 主代理改用 **`general-purpose`**，把该角色的义务要点内联进派单，文件白名单与 AC 不变；
- 交付说明里标注「以 general-purpose 兜底执行 <角色>」；
- **门禁、红先测试、AC 取证、独立评审都不降级**；只有一个上下文时如实写「未独立评审（单上下文）」。

内置外援 **`Explore`** 可用于只读仓库勘察与大范围搜索：不写文件、不是评审权威、不计入名册。何时该派、何时自己查、怎么派见 `skills/dev-team/SKILL.md` §3.2。

## MiniMax Code 侧（用户级子代理，非插件）

MiniMax Code 侧**不用插件形态**：角色是**用户级自定义子代理**，派单手册是**用户级技能**。这样每个角色的模型配置独立可改，不受插件市场版本约束，也不会出现插件与同名角色两套并存。

```text
C:\Users\12247\.minimax\agents\<角色>\agent.md      # 10 个角色，frontmatter 带 model / effort / tools；新增的 advisor 需手工同步到该目录
C:\Users\12247\.minimax\skills\dev-team\SKILL.md    # 派单手册（名册 / 派单模板 / 兜底 / 评审节奏）
```

**改模型**：直接编辑对应 `agent.md` 的 frontmatter，或用 **设置 → 子代理 → 选中角色 → 模型**。

```yaml
model: minimax/MiniMax-M4      # 必须是本机 config.yaml 里真实存在的 provider/model
effort: high                   # 必须是该模型支持的档位
```

模型不可用不会回退到父模型，派发时直接失败——改前先确认模型键在本机存在。**改动在新会话生效**（子代理定义在会话启动时冻结）。

**工具白名单**：只读角色（`architect` / `plan-critic` / `reviewer`）的 `tools` 不含 `write` / `edit`；全部角色 `features.delegation: false`，派单权只在主代理。注意白名单仍含 `bash`（跑 git / 门禁命令需要），所以只读是纪律约束而非沙箱级隔离。

## 与 project-lifecycle 的关系

两者分工明确、互不越界：

- **project-lifecycle** 定义**流程**——七阶段推进、各层义务卡、完成定义与评审收敛判据；
- **dev-team-core**（本插件）只定义**组织**——角色名册、派单、交接、兜底与评审节奏的调度。

**对齐版本**：本插件按 project-lifecycle **1.6.0** 的义务卡同步——CR、M/L 评审门禁、运行链路（动态视图）与就绪收据语义；插件只放指针，规则正文以技能为准。目标仓库装的是 **1.6 以下**版本时，运行链路条款不启用，按该仓库既有文档结构执行。

**运行链路的组织分工**：`architect` / `plan-critic` 在影响面里列出受影响的运行链路场景；实现代理在交付报告里给文件锚点；`docs-governor` 同批更新并核对锚点 / 失败分支；`reviewer` 在 D 文档通道复核（`docs-seven-phase.md` §5 第 ⑨ 项）。运行链路是派生活文档，不进口径指纹、不触发就绪收据失效；把它写成第二份契约（抄字段 / 规则）算反模式。

> project-lifecycle 由 `agent-engineering-skills` 技能包投放：`npx agent-engineering-skills --dest <仓库>`（项目级）或 `--user`（用户级）；本插件不复制其正文。

**冲突优先级**：被服务仓库 `AGENTS.md` / `.agents/rules/` ＞ `project-lifecycle` ＞ dev-team-core。被服务仓库装有 `project-lifecycle` 技能时，各角色按其 `references/layers.md` §2 的义务卡执行；没装也能用，角色卡本身已包含职责边界与交接纪律。

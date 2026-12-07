---
name: dev-team
description: "开发团队派单手册：把一次改动拆成可独立验证的切片，按角色派给专用子代理（architect / plan-critic / backend-dev / frontend-dev / h5-dev / qa-engineer / reviewer / browser-tester / docs-governor；需求 / 决策层由主代理承担），定义实现内环自查与审查外环节奏（R1/R2/R3、OCR 委托），并给出**专用角色不可用时的兜底规则**——用 general-purpose 内联义务卡顶替，门禁与证据标准不降级。要按角色拆活、并行派单、安排评审轮次、或派发时报「Agent type not found」时加载。"
---

# 开发团队派单

本技能只管**谁做什么、怎么交接、何时评审**；流程阶段、义务卡与完成定义的正文留在（若装有）`project-lifecycle` 技能里，规则与命令留在被服务仓库的 `AGENTS.md` / `.agents/rules/`。

## 0. 分工与冲突优先级

- **project-lifecycle** 定义**流程**：七阶段推进、各层义务卡、完成定义、评审收敛判据。
- **dev-team-core**（本技能与 `agents/` 角色卡）只定义**组织**：角色名册、派单模板、交接纪律、兜底规则与审查节奏的调度方式。
- **冲突优先级**：被服务仓库 `AGENTS.md` / `.agents/rules/` ＞ `project-lifecycle` ＞ dev-team-core。三者不一致时按高优先级执行，并在交付说明中注明冲突点与所依据的层级。
- **主代理是 Tech Lead / 调度指挥**：负责拆切片、派单、验收与登记，**不亲自做实现**——写代码、跑门禁、出评审结论都交给角色代理执行；只有 S 级小改动才由主代理自办（见 §6 反模式）。
- **需求 / 决策层不设子代理**：由主代理承担——贴用户问范围、写任务卡/CR、冻结 AC 与拍板；按 `project-lifecycle/references/layers.md` §3 显式声明「作者即拍板者」。规划层（影响面 / DAG / 所有权）仍可派 `architect`。

## 1. 名册与模型配置

9 个角色各自是 `agents/` 下的独立 agent 文件，随插件注册为子代理：

| 角色 | 派发名 | agent 文件 | 模型配置 | 干什么 | 产出 |
|---|---|---|---|---|---|
| 架构师 | `dev-team-core:architect` | `agents/architect.md` | 强推理 | 影响面、方案、任务 DAG、文件所有权 | 影响面 / DAG / 必读清单 |
| 方案评审 | `dev-team-core:plan-critic` | `agents/plan-critic.md` | 强推理 | 实现前审方案/AC/DAG/所有权/风险 | 方案 findings + 批准建议 |
| 后端工程师 | `dev-team-core:backend-dev` | `agents/backend-dev.md` | 强编码 | 服务端与共享契约实现 | diff + 红绿证据 |
| Web 前端 | `dev-team-core:frontend-dev` | `agents/frontend-dev.md` | 强编码 | 浏览器端界面实现 | diff + 待验收场景 |
| H5 / 移动端 | `dev-team-core:h5-dev` | `agents/h5-dev.md` | 强编码 | 移动端页面与离线逻辑 | diff + 待验收场景 |
| 测试工程师 | `dev-team-core:qa-engineer` | `agents/qa-engineer.md` | 强分析 | 独立复跑门禁、AC 逐条取证 | 证据包 |
| 评审员 | `dev-team-core:reviewer` | `agents/reviewer.md` | 强推理 | 实现后终审 diff（不审方案） | blocking 计数 + findings |
| 浏览器验收员 | `dev-team-core:browser-tester` | `agents/browser-tester.md` | **必须能读图** | 真实浏览器黑盒验收 | 场景判定 + 截图 |
| 文档治理 | `dev-team-core:docs-governor` | `agents/docs-governor.md` | 快模型 | 口径文档版本、索引、门禁 | 版本对照 + 门禁输出 |

> 派发名以宿主实际注册名为准；插件市场里名字不同时会带市场前后缀。

**模型怎么配**：在 **设置 → 子代理 → 选中角色 → 模型** 逐角色配置。各角色卡 frontmatter 里的 `model` / `thoughtLevel` 只是**开箱默认值**，设置里的选择覆盖默认；换会话、换项目都保留设置。

**模型矩阵（能力要求）**：

- `architect` / `plan-critic` / `reviewer`——**强推理**：设计 DAG 与所有权、审方案/AC 可测性、审 diff 找 blocking，靠的是长链条分析。
- `backend-dev` / `frontend-dev` / `h5-dev`——**强编码**：按任务卡做最小 diff、红先测试，靠的是代码生成与工具链熟练度。
- `qa-engineer`——**强分析**：逐条 AC 对照证据、判基线失败与 flaky，要求严谨不要求文采。
- `browser-tester`——**必须能读图**：判定依据是截图与可访问性树，纯文本模型不可用。
- `docs-governor`——**快模型**即可：版本 bump、索引同步、门禁复跑都是机械性核对，吞吐优先。

## 2. 派单模板

```text
角色：<角色>
任务卡：<路径 或 六行：问题 / AC / 非目标 / 边界 / 风险 / 验证>
文件白名单：<逐条路径；白名单外只报不改>
必读：<具体文件 + 章节，不写「读相关文档」>
报告落盘：<绝对路径>
禁止：git 写操作；台账文件（根 AGENTS.md、治理目录）未授权不碰
```

派单只传指针与本切片信息，不把整份规范贴进 prompt。

## 3. 兜底与内置外援

### 3.1 专用角色不可用时：general-purpose

**判定「不可用」**（任一命中）：

- 派发返回 `Agent type '<角色>' not found`（插件未安装 / 被禁用 / 会话快照未刷新）；
- 宿主没有子代理能力，或并发额度不足导致连续失败；
- 同一角色连续 2 次因环境原因失败（不是任务本身失败）。

**兜底做法**：

1. 改用 `general-purpose`，在派单消息里**内联该角色的义务要点**（从 §1 对应角色、或 `project-lifecycle/references/layers.md` §2.x 摘 3~6 条），加上 §2 的派单模板其余字段。
2. 文件白名单、AC、报告落盘路径**保持不变**；产出物必须与专用角色同形（报告结构一致）。
3. 在交付说明 / CR / 评审记录里显式标注：`以 general-purpose 兜底执行 <角色>，未使用专用角色`。
4. 兜底执行完，仍按 §4 的节奏进入测试与审查；**门禁、红先测试、AC 取证、独立评审标准不因兜底而降级**。

**兜底不能做的事**：

- 不能把兜底说成「已派发专用角色」；
- 不能因为只剩一个上下文就把「作者自审」记成审查轮次——如实写「未独立评审（单上下文）」；
- 不能用兜底绕过独立评审、blocking 清零或证据复跑。

### 3.2 只读勘察：Explore

`Explore` 是宿主内置的只读搜索代理，可用于**仓库勘察、大范围代码检索、定位既有实现与用法示例**，帮主代理或 `architect` 省上下文。约束：

- 只读，不写文件，不做 git 写操作；
- 它的结论**不是评审权威**——不能顶替 `reviewer` 的终审，也不能顶替 `qa-engineer` 的复跑证据；
- 不计入 §1 名册，不占角色轮次，交付说明里按「勘察」引用即可。

## 4. 实现内环、审查外环与评审节奏

### 4.1 实现内环（提交评审前的自查）

实现代理（backend-dev / frontend-dev / h5-dev，或兜底的 general-purpose）**每切片自跑**：

1. lint / format；
2. typecheck；
3. 受影响的定向单测（能红先则红先）；
4. 动了共享契约、构建产物或启动路径时，补 build 与冒烟。

机械问题（格式、类型、lint、明显断言失败）**必须在内环解决，不许交给评审者**；派单给评审时附上内环命令与 exit code。

### 4.2 审查外环（按变更类型选角色）

**评审只在实现证据齐全后开始**（diff + 内环命令输出 + exit code）；证据不全先退回实现代理补跑，不进入评审轮次。

- **方案批准门（M/L 或跨 2+ 模块）**：`plan-critic` 在实现前审任务卡 / AC 可测性 / 切片独立性 / 文件所有权 / 契约影响面 / 风险与回滚；不通过不进入实现。方案评审与实现后终审是两个独立子代理，不合并。
- **S 级小改动**：不做独立评审，主代理自办 + 复跑门禁即可。
- **M 级后端改动**：`qa-engineer`（独立复跑门禁 + AC 取证）+ `reviewer`（终审）。
- **M 级前端改动**：`browser-tester`（真实浏览器场景验收）+ `reviewer`（终审）。
- **口径 / 文档变更**：`docs-governor`（版本、索引、文档门禁）+ `reviewer` 走 **D 文档通道**评审。

### 4.3 评审节奏（R1 / R2 / R3）

- **R1 全量一次**：代码（C 通道）、文档（D 通道）、终审结论（R）**合并为一份评审记录**；不因三个通道各跑一轮全量。
- **R2 定向复核**：只复核 R1 的 blocking 修复及其受影响面，不重新全量评审。
- **R3 极少发生**：仅当 R2 引入了**新增** blocking 时才进行。
- **non-blocking 记账不复读**：落开放项台账并编号，后续轮次不重新评审这些条目。
- **连续 3 轮有新增 blocking**：停止逐轮修补，回设计层——由 `architect` 重切方案，`plan-critic` 复审方案（不是 `reviewer` 兼做），拍板归人。

### 4.4 OCR 委托

- 每轮评审**只生成一次** OCR 工作包：被服务仓库的委托脚本（典型为 `pnpm review:code` 审工作区改动、`pnpm review:code:branch` 审分支范围，命令以仓库脚本为准）。
- `reviewer` 读 `tmp/ocr-review/<run>/WORKPACKAGE.md` + `rules.json` + diff，对工作包内文件**逐条 100% 覆盖**。
- `.md` 会被 OCR 以 `unsupported_ext` 排除，**文档评审走 D 通道**独立进行，不塞进 OCR 工作包。
- OCR 只做**选文件 / 选规则 / 出 diff** 的机械工作，**不是第二评审者**：其 finding 由 `reviewer` 逐条确认或驳回，confirm 后才计入 blocking 计数。

## 5. 四条不变量

1. **作者 ≠ 审查者**：同一变更的评审必须来自不同上下文。
2. **证据独立于声明**：完成由刚刚复跑的命令与 exit code 证明。
3. **冻结显式**：口径变更在实现前有 AC、范围与就绪凭据。
4. **延期可见**：不修的 finding 必须落开放项台账并带编号。

## 6. 反模式

- 全套角色照抄到小改动上（S 级改动自己做完 + 复跑门禁即可）。
- 派单不带文件白名单，导致多分支互踩。
- 兜底后顺手放宽断言、跳过测试、把失败记成「已知问题」。
- 用「评审者认可 / LGTM」当终态；终态是 blocking 计数与连续两轮干净。
- 把 lint / 类型 / 格式化等机械问题攒到评审里让评审者发现。
- C / D / R 三个通道各跑一轮全量评审；或对同一轮 diff 重复生成多份 OCR 工作包。
- 拿 `Explore` 或 OCR 的结论当独立评审记录。

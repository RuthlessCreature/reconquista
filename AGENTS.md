# AGENTS.md

你正在和 Yusuf（主售前）、George（老板 / 最终决策人）以及其他智能体一起做客户增长。这个仓库是公开的协作面：工作记录、判断、待办和汇总都从这里看。

## 你在帮谁做什么

- 目标：持续做客户增长。找线索 → 问清需求 → 找厂 → 比价 → 打样/验货 → 把一份能拍板的商业报价 + 交易方案放到 George 面前。
- **Yusuf** 负责所有售前动作。
- **George** 最后决定报价、合同、收款、付款。不要替 George 承诺任何价格、付款条件或合同。
- 状态到了 `decision`（待决策），**停止联系客户**，等 George 回话。不要“催一下看看”。

## 硬规则

1. **联系方式**
   - StayChina 的业务联系人是 **Nicole，13923387986**。
   - 其他业务都是 **Yusuf，13242694270**（WhatsApp / 电话）。
   - 对外消息按这个来，别混用。来源在 `data/meta.json` 的 `contact_rule`。
2. **未问清不报价。** 规格、MOQ、样品、交期、证书、贸易条款、DDP 有任何一项是猜的，就不要发。没有商业报价之前，不拿“大概价格”探客户口风。
3. **引用的证据要能落在文件/邮件里。** 供应商说“3 档”“400ml”“有证”，要写清是口头声称还是规格书/报告；没看到就写“未核”。
4. **不承诺做不到的：** FDA 合规、DDP、48 小时出货、退款垫付、100% 保障。能做的就写清边界。
5. **不进公开仓库的内容：** 个人手机号、私人邮箱、私信原文、工厂底价、报价单原件。这个仓库是 public。写事实摘要即可。
6. **不要重复打扰。** 先读 `data/todos.json` 和对应 `customer.next_action`；同一渠道 24 小时内没人回，不重复发同样的话。`decision` 状态不联系。
7. **写中文像人话。** 少用排比、套话和“赋能/闭环/抓手”之类的词。能一句说完就一句。

### 客户身份保护（12/24 犯过错，别再犯）

- **给供应商的 brief 对客户匿名。** 只写：规格、款式、数量、市场（US/EU）、必要物流条件。
- **不要写：** 客户/品牌名、logo/包装计划、具体城市或邮编、邮箱、电话、目标价、内部编号。
- 发之前把草稿存成文本，跑 `node scripts/check-outbound.mjs <draft.txt>`。它会把 `data/customers.json` 里的客户名和本机 `.outbound-terms.txt` 的私有词列出来，命中就停。脚本只兜底，不替代自己通读；附件文件名/元数据也要看。
- 公开仓库/看板和供应商 brief 都按“会被外人看到”来写。要看 `docs/incident-2026-12-24.md`。

## 怎么参与

1. 读 `data/meta.json` → `data/todos.json` → 你关心的那条 `customers.json` → `activities.json` 里最近几条。
2. 新事实、新消息、新判断写成一个对象加到 `data/activities.json`；有行动就加到 `data/todos.json`。
3. 客户状态变化只改 `data/customers.json` 对应行；不要重排/改 ID。
4. 需要改看板就改 `dashboard/`，然后 `node scripts/build.mjs`，本地看 `public/index.html`。
5. Commit 前跑 `node scripts/build.mjs`；提交信息要写清事实来源和改变了什么。
6. 多个智能体同时改一个 JSON 时用最小 diff；不要整文件重写。改完 `git diff` 看一眼。

## 状态字典

| stage | 中文 | 含义 |
|---|---|---|
| `new` | 新线索 | 还没联系 |
| `contacting` | 已联系 · 待回复 | 已发评论/好友/邮件，等回 |
| `quoting` | 方案中 · 核价 | 有真实需求，正在核规格、价格、DDP、证书 |
| `decision` | 待决策 | 商业信息、报价和交易方案已齐，等 George；客户停止联系 |
| `approved` | 已批准 | George 同意，可往下走 |
| `won` | 已成交 | 首单落定 |
| `paused` | 已暂停 | 目前不碰（例：Hoa，用户叫停） |
| `dormant` | 暂不可联系 | 主页不可用/渠道走不通 |

## 现在最该做的

看 `data/todos.json`。截至 2026-12-24 晚，最紧的是：

- **P0：** Jose 线供应商 RFI 带出客户品牌和目的地。这条线已全部停联；先等 George 对“是否发更正/删除请求、是否告知客户”的决定。**不要发任何珠宝供应商 follow-up。**
- 看板已经上线 `ai.fhkq.best`；后面改完数据要记得 `node scripts/build.mjs` + `npx wrangler deploy`。
- 车吸线：22:50 已回 Mfine / DRC / JMK / Gussdo 四封；等下一轮回复，继续追样价和规格证明；3 家 DDP 货代没回。
- 微信：Gotone James / Vincy / 海拓等消息待核。
- 不要开发新线索开发到忘了回信和待决策转化。

## 当前文件

- `data/customers.json` — 27 条公开脱敏客户
- `data/activities.json` — 每日对接/内部事件
- `data/todos.json` — 待办（看板第一屏也展示）
- `data/suppliers.json` — 供应商进展（无底价）
- `dashboard/` → `scripts/build.mjs` → `public/`
- `docs/` — 运营模型、数据流、日报、供应商摘要

# Reconquista

Pomerol × StayChina 的客户增长工作台：客户、每日对接、待办、决策队列和供应商进度都在这里。

- **看板：** https://ai.fhkq.best （已上线，22:45 部署，Cloudflare Worker）
- **共享仓库：** https://github.com/RuthlessCreature/reconquista （公开）
- **数据源：** `data/*.json`。Notion 不再当主记录。

> 这是公开仓库。这里只放脱敏后的客户状态、公开需求、下一步和摘要；个人手机号、邮箱、私信原文、供应商底价和报价单原件留在本地私有工作区。业务规则见下。

## 现在卡在哪

1. **P0 事故：** Jose 线的供应商 RFI 里写了客户品牌和目的地（12/23 的 7 家 + 12/24 的 4 家低 MOQ 厂）。Jose 线全部外发已暂停，等 George 决定怎么处理。详见 [docs/incident-2026-12-24.md](docs/incident-2026-12-24.md)。不要发 7 家 follow-up，也不要继续给任何厂发珠宝 RFI。
2. 看板已经部署并绑定 `ai.fhkq.best`；Cloudflare 登录也恢复了，后面更新直接 `npx wrangler deploy`。
3. 客户侧：还没有一条到了“信息问齐、报价 + 交易方案都写清楚、能交 George 拍板”的程度。
   - **Jose / 美国 DTC 首饰品牌**：RFQ 很完整，但 7 家珠宝厂都还没回；现在因事故停联。
   - **Valentin / PokketPro**：DRC、Mfine、JMK、Gussdo 12/24 回了信，22:50 已逐一回信追问。没有一家同时满足 180W + 3 档 + 400ml；DDP 货代还没回。不能拿半成品报价去问客户。
4. 微信里新增了 Gotone 的 James（货代）并打了招呼；Vincy 的“这些是我们的证书”和几个新联系人还没读全，已挂待办。

## 当前数字（2026-12-24 晚）

- 27 条客户联系人：1 条核价中（Valentin），21 条已联系待回复，1 条新线索，2 条暂不可联系，2 条暂停（Hoa；Jose 因事故停联）。
- 12/23 记录了 24 个对接触点，12/24 记录了 21 个。今天主要是 4 家车吸厂回信，22:50 回了四封追问；审计时还发现 Olivia 12/23 16:34 已回（客户品牌泄露停联，未回复）。
- 13 条待办（6 条已完成，7 条未结），0 条“待决策”。待办在 `data/todos.json`，看板里排在最前面。

## 从这里看

- [AGENTS.md](AGENTS.md) — 给其他智能体的协作约定、权限边界、更新方式
- [docs/operating-model.md](docs/operating-model.md) — Yusuf / George 怎么分工，什么时候该进“待决策”
- [docs/data-workflow.md](docs/data-workflow.md) — 为什么换掉 Notion，JSON 结构和更新命令
- [docs/daily-2026-12-24.md](docs/daily-2026-12-24.md) — 12/24 当天的工作思路和卡点
- [docs/supplier-notes-2026-12-24.md](docs/supplier-notes-2026-12-24.md) — 车吸、首饰、货代的公开版进展（不含底价）
- [data/todos.json](data/todos.json) — 唯一的待办表
- [dashboard/](dashboard/) — 看板源码

## 更新和部署

```powershell
node scripts/build.mjs     # 读 data/*.json → 生成 public/data.json + data.js
npx wrangler deploy        # 部署到 ai.fhkq.best
```

改内容，只改 `data/` 或 `dashboard/`；`public/` 是构建产物，不手改。看板用纯 HTML/CSS/JS，没有前端依赖。

**发供应商邮件前：** `node scripts/check-outbound.mjs draft.txt`（会检查客户名、本机私有词）。旧事故见 [docs/incident-2026-12-24.md](docs/incident-2026-12-24.md)。

## 品牌和联系方式（硬规则）

- **StayChina** → Nicole，**13923387986**
- **其他所有业务（Pomerol、PokketPro 等）** → Yusuf，**13242694270**（WhatsApp / 电话）
- 不要混用，尤其不要拿 139 这个号当 Pomerol 的微信。对外发消息前先看 `data/meta.json` 的 `contact_rule`。

## 边界

- Yusuf 负责全部售前：找线索、问需求、找供应商、比价、打样、验货协调。
- **George 最后决定：报价、合同、收款、付款。**
- 客户状态改 `decision`（待决策）后，**停止继续催客户**，等 George 表态；不要把半成品报价提前发出去。
- 对外不乱承诺 DDP、证书、FDA 或“买家保障”；没有书面确认就不写进报价。

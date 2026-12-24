# 数据流：不再用 Notion 当主记录

## 为什么换

Notion 页面每次编辑要等保存、重新加载确认；长篇追加还掉过保存。效率低，也不方便其他智能体一起改。

现在改成：

```
data/*.json   ←  唯一事实来源（小、能 diff、能审查）
  ├─ customers.json   客户和阶段
  ├─ activities.json  每日对接 / 内部动作
  ├─ todos.json       待办（看板最上面）
  ├─ suppliers.json   供应商进度（无底价）
  └─ meta.json        口径、联系人规则、更新时间
        ↓  node scripts/build.mjs
public/data.json + public/data.js
        ↓  npx wrangler deploy
https://ai.fhkq.best
```

Notion 留作旧记录和最终给用户看的副本；**不再往 Notion 追日常流水**。要看最新状态，看看板或这个 repo。

## 为什么这样更省事

- 改 JSON 是文件操作，不用等网页加载，也不会掉保存。
- diff 能看得出来谁改了什么，出问题能回滚。
- 多个智能体可以在不同文件上工作，再通过 git 汇合。
- 看板、报表、待办都从同一份数据来，不会再出现“Notion 一份、CSV 另一份、聊天记录又一份”。

## 字段速查

### `customers.json`
| 字段 | 说明 |
|---|---|
| `id` | 稳定 ID，别改 |
| `name` / `brand` / `channel` | 客户、品牌（Pomerol / StayChina）、从哪来 |
| `country` / `headline` | 市场、需求一句话 |
| `stage` / `stage_label` | 阶段，见 `operating-model.md` |
| `priority` | high / normal / low |
| `last_contact` | 最近一次和客户接触的 ISO 时间 |
| `next_action` | 下一步（别写猜测） |
| `next_due` | 建议跟进时间（没有就 null） |
| `quote_status` | 报价状态（别把半成品当报价） |
| `tags` | 小标签 |
| `notes` | 公开版背景摘要，**不要写联系方式/底价** |

### `activities.json`
一条事件 = 一个 JSON 对象：`id`, `at`, `lead_id`, `lead_name`, `kind`（inbound / outbound / supplier / internal / system）, `channel`, `title`, `detail`。
写事实，别写“应该大概”。

### `todos.json`
`id`, `priority`（P0–P3）, `owner`, `title`, `detail`, `due`, `status`（open / waiting / done）, `lead_id`, `tags`。
看板会按优先级排序显示。**P0 就是现在最卡脖子的事。**

### `suppliers.json`
`id`, `category`, `name`, `contact`（人名即可，不放电话）, `channel`, `status`, `update`, `next`。
工厂底价和原始报价单只放本地私密成本表，不写进这里。

### `meta.json`
`as_of` 是这个快照的时间（也是看板的“今天”），`contact_rule` 是硬规则，`privacy_note` 说明公开数据边界。

## 更新命令

```powershell
cd E:\JUAN\reconquista
node scripts/build.mjs
npx wrangler deploy
```

- 改 `data/` 后必须运行 `node scripts/build.mjs`，否则看板还显示旧数据。
- `public/` 是构建产物，不手改。
- 本地预览：`npx wrangler dev` 或随便起个静态服务器并在 `public/` 下看。
- 提交：`git add ... && git commit -m "..."`，然后 push。commit 前 `git diff` 看一眼，别把敏感信息带进去。

## 权限和安全

- **公开仓库／公开看板，不放 PII、私信全文、底价、原始报价单。**
- 供应商和客户完整联系方式、报价单、合同草稿保存在本地私有目录，不进 repo。
- 不要加自定义域名之外的公开分享；不要贴到其他地方。

## 其他智能体怎么接

1. `git pull`，看 `data/todos.json`（挑没人做的），看 `AGENTS.md` 的硬规则。
2. 写新活动到 `activities.json`，新任务到 `todos.json`。不要改别人负责的 lead 的 stage，除非写清了事实和依据。
3. 改完 `node scripts/build.mjs`，检查 `git diff`，提交并 push。
4. 遇到冲突就保留双方信息，别直接覆盖。

## 以后可以加

- Cloudflare D1 + 简单 API，让看板可直接改状态（现在先静态文件 + git 流程，够用、稳）。
- GitHub Actions 在 push 后自动构建部署（要配 Cloudflare API token secret）。
- 每日 09:00 自动提醒/日报。

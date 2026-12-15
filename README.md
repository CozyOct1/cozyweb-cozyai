# CozyAi

AI 订阅全球定价比价站（[ai.cozyweb.cloud](https://ai.cozyweb.cloud)）。汇总 26 款 AI 产品在 App Store 与 Google Play 各地区的公开订阅价格，按当日汇率折算人民币，并与美国区价格对比。

[访问站点](https://ai.cozyweb.cloud/) · [采集器说明](collector/README.md) · [价格数据](public/assets/prices.json)

## 数据流

```mermaid
flowchart LR
  A[App Store / Google Play<br/>公开价格页] --> B[GitHub Actions<br/>每日 20:17 UTC]
  R[open.er-api.com<br/>人民币汇率] --> B
  B --> C[collector/collect.py]
  C --> D[public/assets/prices.json]
  D --> E[服务器每小时拉取<br/>cozyai-prices-pull.timer]
  E --> F[ai.cozyweb.cloud]
```

## 快速开始

需要 Node.js 20.19+ 或 22.12+ 与 npm。仓库内置一份最新价格快照，无需先运行采集器。

```bash
npm install
npm run dev
```

打开终端提示的本地地址（默认 `http://localhost:5173`）。构建生产文件运行 `npm run build`，产物输出到 `dist/`。

## 功能

| 功能 | 说明 |
| --- | --- |
| 产品切换 | 顶部 Tabs 切换 26 款 AI 产品，地址栏同步 `#/<slug>` |
| 双商店数据 | App Store 最多 21 个地区、Google Play 最多 25 个地区，因产品上架情况而异 |
| 价格对比 | 各档套餐显示折算人民币价格，相对美国区标为更低 / 相同 / 更高 |
| 最低价速览 | Highlights 卡片直接给出每档套餐的全球最低价地区与差价 |
| 币种切换 | 人民币 / 美元显示切换 |
| 搜索与排序 | 按地区筛选、按列排序，桌面端表格、移动端卡片列表 |
| 地区详情 | Popover 显示本地标价、税费、账户风险与快照日期 |
| 调价记录 | 展示产品历史价格变化，仅记录本币金额变动 |
| 明暗主题 | 跟随系统或手动切换，偏好保存在 `localStorage` |

## 价格采集

价格数据由 [GitHub Actions 工作流](.github/workflows/collect.yml) 每日 20:17 UTC 在海外 runner 上全量采集并提交回仓库，也可在 Actions 页面手动触发。采集器为纯 Python 标准库，详见 [collector/README.md](collector/README.md)。

手动运行全量采集：

```bash
python3 collector/collect.py --site-dir public --jobs 16
```

只更新 App Store 与汇率（无需代理）：

```bash
python3 collector/collect.py --site-dir public --skip-play
```

采集器支持 `--products`、`--regions`、`--dry-run`、`--jobs` 参数。Google Play 在中国大陆不可直连，本地运行时需配置代理；服务器端原有 `systemd/` 定时采集示例仅更新 App Store 与汇率。

## 部署

### 静态站点

```bash
npm run build
```

将 `dist/` 内容部署到站点目录（生产环境为 `/opt/homelab/data/caddy/site/cozyai`），由 Caddy 提供静态文件服务，`try_files` 回退到 `/index.html`。

### 服务器同步价格

`collector/server/` 提供服务器端拉取脚本与 systemd 单元：

```bash
sudo install -m 0755 collector/server/pull-prices.sh /opt/cozyai/pull-prices.sh
sudo install -m 0644 collector/server/cozyai-prices-pull.service \
  collector/server/cozyai-prices-pull.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now cozyai-prices-pull.timer
```

脚本通过 GitHub API 下载 `prices.json`，仅当远端 `generatedAt` 更新时才覆盖站点文件，默认每小时检查一次。

## 配置

| 变量 / 参数 | 用途 | 默认值 |
| --- | --- | --- |
| `PRICES_URL` | 服务器拉取脚本的数据地址 | GitHub API 的 `contents/public/assets/prices.json` |
| `SITE_DIR` | 站点资源目录 | `/opt/homelab/data/caddy/site/cozyai/assets` |
| `HTTP_PROXY` | `run-local.cmd` 采集代理 | `http://127.0.0.1:7897` |
| `REMOTE_HOST` | `run-local.cmd` 上传目标 SSH 主机 | `tencent` |
| `REMOTE_SITE` | `run-local.cmd` 上传目标目录 | `/opt/homelab/data/caddy/site/cozyai` |
| `collect.py --site-dir` | 价格数据写入的站点目录 | 必填 |
| `collect.py --jobs` | 并发请求数 | `16` |

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `src/` | React 前端：产品切换、Hero、最低价卡片、价格表 / 移动端卡片、调价与页脚 |
| `src/lib/format.js` | 货币格式化、价格取值与最低价计算 |
| `public/assets/prices.json` | 当前价格快照（采集器输出） |
| `public/vendors/`、`public/flags/` | 产品图标与地区旗帜 |
| `collector/` | 采集器、Windows 本地脚本与服务器拉取单元，见 [collector/README.md](collector/README.md) |
| `scripts/make-logo.cjs` | 从源图生成透明 Logo 与站点图标，依赖 `sharp` |
| `.github/workflows/collect.yml` | 每日 GitHub Actions 自动采集 |

技术栈为 React 19、Vite 8、Tailwind CSS v4 与 HeroUI v3（`@heroui/react`、`@heroui/styles`）。

## 数据格式

`prices.json` 包含 `generatedAt`、`rate`（1 USD 兑 CNY）、`rates`（各币种汇率）、`sources.apple/play`（更新时间与状态）以及 `products` 数组。每个产品包含 `slug`、`name`、`developer`、`plans`、`appstore`（地区行）、`play`（价格区间行）与 `changes`（最多 30 条调价记录）。

## 说明

- 价格取自 App Store 与 Google Play 公开展示的订阅价格，仅供参考；实际扣款以商店结算为准。
- 站点外观与前端实现为本项目原创；产品名称、厂商图标与地区旗帜资源归各自所有者所有。

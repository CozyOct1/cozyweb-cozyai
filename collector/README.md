# CozyAi 采集器

抓取各 AI 产品在 App Store 与 Google Play 各地区公开的应用内订阅价格，按当日汇率折算为人民币，并与上一份 `prices.json` 比较、记录调价。

- 输出：`<site-dir>/assets/prices.json`（`--site-dir` 指向站点目录，脚本只写这个文件）
- App Store：21 个地区；Google Play：25 个地区（仅公开价格区间）
- 纯 Python 标准库，无第三方依赖

## 用法

```bash
python collect.py --site-dir path/to/site            # 全量（App Store + Google Play）
python collect.py --site-dir path/to/site --skip-play   # 仅 App Store + 汇率
python collect.py --site-dir path/to/site --products chatgpt,claude --dry-run
```

常用参数：`--products`（按 slug 过滤）、`--regions`（按地区代码过滤）、`--dry-run`（不写文件）、`--jobs`（并发请求数，默认 16）。

## GitHub Actions（推荐）

仓库内置 `.github/workflows/collect.yml`：每天 20:17 UTC 在 GitHub 的海外 runner 上跑全量采集（也可在 Actions 页面手动触发），并把更新后的 `public/assets/prices.json` 提交回仓库。runner 可直连 App Store 与 Google Play，不需要代理。

服务器只需定时拉取仓库里的最新数据：把 `server/pull-prices.sh` 放到 `/opt/cozyai/pull-prices.sh`，`server/cozyai-prices-pull.{service,timer}` 放到 `/etc/systemd/system/`，然后：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now cozyai-prices-pull.timer
```

脚本通过 GitHub API 下载并校验 payload，仅当远端的 `generatedAt` 比本地新时才覆盖 `assets/prices.json`（避免把本地手动采集的较新数据回退）；定时器每小时检查一次。可用 `PRICES_URL`、`SITE_DIR` 环境变量覆盖默认值。

## 运行环境

- **App Store 与汇率**：任何能访问 `apps.apple.com` / `open.er-api.com` 的机器都可以。脚本用 `X-Apple-Store-Front` 头绕过 App Store 的地区跳转。
- **Google Play**：部分地区（如中国大陆）无法直接访问，需要代理。典型做法：服务器只跑 `--skip-play`，Google Play 由一台能出海的 Windows 机器补齐并上传（见 `run-local.cmd`）。

## 服务器（systemd，仅 App Store）

把 `collect.py` 放到 `/opt/cozyai/collector/`，`systemd/` 下的两个 unit 放到 `/etc/systemd/system/`，按需修改 `ExecStart` 里的站点路径，然后：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now cozyai-collector.timer
```

定时任务只更新 Apple 价格与汇率，已有的 Google Play 数据会原样保留。

## Windows（全量 + 上传）

`run-local.cmd` 会先下载服务器上的现有数据，跑全量采集，再用 `scp` 上传回去。依赖：

- 可免交互登录服务器的 SSH 别名（默认 `tencent`，可用环境变量 `REMOTE_HOST` 覆盖）
- 服务器上免密 `sudo`（用于读写站点目录）
- Python 在 PATH 中
- 如需代理，默认 `HTTP_PROXY=http://127.0.0.1:7897`，可用环境变量覆盖

站点目录默认 `REMOTE_SITE=/opt/homelab/data/caddy/site/cozyai`。

注册为每日计划任务（默认 21:30）：

```powershell
.\register-task.ps1 -At "21:30"
```

## 目录

- `collect.py`：采集与合并逻辑
- `run-local.cmd`：Windows 全量采集并上传
- `register-task.ps1`：注册 Windows 计划任务
- `systemd/`：服务器端直接采集的定时任务示例（可选）
- `server/`：服务器拉取 GitHub 上最新 `prices.json` 的脚本与 systemd 单元

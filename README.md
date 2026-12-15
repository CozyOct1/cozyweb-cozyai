# CozyAi

AI 订阅全球定价比价站（[ai.cozyweb.cloud](https://ai.cozyweb.cloud)），汇总 26 款 AI 产品在 App Store 与 Google Play 各地区的公开订阅价格，按人民币折算并与美国价格对比。

## 技术栈

- React 19 + Vite
- Tailwind CSS v4 + HeroUI v3（`@heroui/styles`）
- 数据文件：`public/assets/prices.json`（构建后输出到 `assets/prices.json`）

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

产物在 `dist/`，上传到站点目录即可；抓价流程会定期覆盖部署目录下的 `assets/prices.json`。

## 目录

- `src/components`：页面区块（价格表/移动端卡片、产品切换、调价、页脚等）
- `src/lib/format.js`：货币格式化与价格取值工具
- `public/vendors`：各 AI 产品图标
- `public/flags`：国家/地区旗帜
- `scripts/make-logo.cjs`：从源图生成透明 Logo 与站点图标（需 `sharp`）
- `collector/`：价格采集器（App Store / Google Play + 汇率），详见 `collector/README.md`

价格数据由 GitHub Actions（`.github/workflows/collect.yml`）每日运行 `collector/` 下的 Python 采集器更新并提交回仓库，服务器定时拉取。

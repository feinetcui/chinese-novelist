# 中文小说创作助手

基于 Next.js 的中文小说创作平台，调用 AI 大模型完成从大纲规划到章节撰写的全流程创作。用户自带 API Key，所有数据存储在浏览器 IndexedDB 中。

## 功能

- 多阶段创作流程：题材选择 → AI 生成标题 → 大纲/人物/写作计划 → 逐章流式写作 → 自动润色 → 完结校验
- 支持 Anthropic (Claude) 和 OpenAI 兼容协议（DeepSeek、各类中转服务等）
- 小说数据本地存储，支持导出为 ZIP

## 本地开发

```bash
npm install
npm run dev
```

访问 http://localhost:3000 ，首次使用点击右上角「设置」配置 API。

## 部署到 Vercel（推荐国内用户）

1. Fork 本项目到你的 GitHub 账号
2. 登录 [Vercel](https://vercel.com)，点击「Import Project」
3. 选择你 Fork 的仓库，直接点击 Deploy
4. 部署完成后即可通过 Vercel 分配的域名访问

Vercel 在国内可以正常访问。

## 国内用户 API 配置

由于 `api.anthropic.com` 在国内无法直接访问，你可以通过以下方式解决：

1. 点击页面右上角「设置」
2. **API 协议** 选择「OpenAI 兼容」
3. **API 地址** 填入你的中转服务地址（如 NewAPI、OneAPI 等）
4. **API Key** 填入中转服务提供的 Key
5. **模型名称** 填入中转服务支持的模型（如 `deepseek-chat`、`claude-sonnet-4-20250514` 等）

你也可以直接点击预设按钮快速选择 DeepSeek 等国内可用的模型。

## Cloudflare Workers 部署

```bash
npx opennextjs-cloudflare build
npx wrangler deploy
```

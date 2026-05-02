# Vue 思维导图 + AI（最小可行演示）

快速启动：

1. 安装依赖

```bash
cd e:\code\web\xx
npm install
```

2. 启动本地 AI 代理（可选，若不启动将使用 mock 数据）

```bash
# 在 Windows PowerShell 中
setx OPENAI_API_KEY "your_api_key_here"
npm run server
```

3. 启动前端

```bash
npm run dev
```

说明：
- 前端使用 Vue3 + Vite + Element Plus。
- AI 生成功能通过 `http://localhost:3000/api/generate` 代理访问 OpenAI，生产环境请用后端安全存储 API Key。
- 功能包含：新增/拖拽节点、连线、AI 生成（proxy）、导出 PNG/PDF/MD/JSON、撤销/重做、本地存储、深色模式、全屏。

# Copywriter Studio — AI 文案工作台

前后端分离的 AI 文案生成工具：**Node.js (Express) 后端 + Vue 3 (Vite) 前端**，包含生成器、模板库、历史记录和设置页面。

内置**本地文案引擎**——无需任何 API Key 即可离线生成结构化文案（中英文自动识别，含小红书种草笔记、爆款标题、探店、好物合集等格式）；也可在设置页一键切换到任意 **OpenAI 兼容 API**（OpenAI / DeepSeek / Moonshot / Ollama 等）。

## 功能

| 页面 | 功能 |
| --- | --- |
| 落地页 `/` | Hero、浏览器 mockup、工作流分类卡片、页脚 |
| 生成器 `/generate` | 提示词 + 6 种语气 + 3 档长度 + 关键词标签；生成、编辑（富文本浮动工具条）、保存/更新、复制、下载 Markdown/纯文本、重新生成、删除；Ctrl/Cmd+S 快捷保存；未保存离开提醒 |
| 模板库 `/templates` | 4 组分类（含 Rednote 小红书）共 10 个模板，搜索、详情弹窗、一键带入生成器 |
| 历史记录 `/history` | 分页列表、关键字搜索、类型筛选、查看弹窗、编辑回填、删除、计数 |
| 设置 `/settings` | 本地引擎 / OpenAI 兼容供应商切换、连接测试、默认语气与长度、数据导出/清空 |

## 快速开始

```bash
# 1) 后端（端口 3001，同时托管前端构建产物）
cd server && npm install && npm start

# 2) 前端开发模式（端口 5173，代理 /api → 3001）
cd client && npm install && npm run dev
```

开发模式访问 http://localhost:5173 ；生产模式：

```bash
cd client && npm run build   # 产物输出到 client/dist
cd server && npm start       # 访问 http://localhost:3001 即可（自动托管 dist + SPA 回退）
```

首次启动时历史记录为空；保存文案后会在 `server/data/db.json` 中建立本地数据文件。设置保存于 `server/data/settings.json`，这两个运行时文件不会纳入 Git。

## 接入 OpenAI 兼容 API（可选）

在 **Settings → AI Provider** 中切换到 `OpenAI-compatible`，填入 Base URL、API Key、Model 并 Save；也可用环境变量预置（见 `server/.env.example`）：

```bash
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

供应商不可用时：使用中会明确报错（502），未保存供应商配置则回退本地引擎并给出提示。

## Docker Compose 部署

服务器需要 Docker Engine 和 Compose 插件，无需保留源码和 `Dockerfile`。参照 cnb2api-panel 的部署结构：应用容器 + Watchtower 自动更新（默认开启，每 10 分钟检查镜像，仅更新本项目容器）。

```bash
# 1) 下载部署文件（首次部署）
#    docker-compose.yaml  .env.example
cp .env.example .env   # 按需修改端口 / 镜像 / API Key
mkdir -p data logs

# 2) 启动
docker compose pull
docker compose up -d
docker compose logs --tail=100 app

# 3) 升级（也可等 Watchtower 自动更新）
docker compose pull && docker compose up -d
```

访问 `http://127.0.0.1:3001`（默认仅绑定 loopback，生产建议 Nginx/宝塔反代并配置 HTTPS）。对外端口在 `.env` 中改 `APP_PORT`，需要直接对外时把 `BIND_HOST` 改为 `0.0.0.0`。

**数据（"数据库"）**：本项目使用本地 JSON 文件存储（`server/data/db.json` 与 `settings.json`），Compose 将宿主机 `./data` 目录挂载到容器 `/app/data`。数据保存在宿主机，升级/重建镜像不会丢失；备份只需拷贝 `./data` 目录（连同 `.env`，其中可能包含 API Key）。

**自动更新**：Watchtower（`nickfedor/watchtower`）通过 `com.centurylinklabs.watchtower.enable` 标签 + `COMPOSE_PROJECT_NAME` scope 只更新本项目的 `app` 容器，更新后自动清理旧镜像；轮询间隔由 `WATCHTOWER_POLL_INTERVAL`（秒）控制。修改 `.env` 后仍需 `docker compose up -d` 生效。

**本地构建**（不经过镜像仓库）：取消 `docker-compose.yaml` 中 `app` 下的本地 `build:` 注释块，然后执行

```bash
docker compose up -d --build
```

私有镜像需先在宿主机 `docker login`；Watchtower 拉取私有镜像需将 Docker `config.json` 只读挂载为其 `/config.json`（可用 override 文件，不要提交凭据）。

## API 一览

```
GET    /api/health             健康检查
POST   /api/generate           生成文案 { prompt, tone, length, keywords[], templateId }
GET    /api/documents          列表 ?search=&type=&page=&pageSize=
POST   /api/documents          新建
GET    /api/documents/:id      详情
PUT    /api/documents/:id      更新
DELETE /api/documents/:id      删除
POST   /api/documents/clear    清空
GET    /api/documents/export   导出全部 JSON
GET    /api/templates          模板分类 ?search=
GET    /api/settings           读取设置（API Key 脱敏返回）
PUT    /api/settings           保存设置
POST   /api/settings/test      供应商连接测试
```

## 结构

```
├── server/                  # Express 后端
│   └── src/
│       ├── index.js         # 入口：CORS、路由、静态托管、错误处理
│       ├── routes/          # generate / documents / templates / settings
│       ├── services/
│       │   ├── engine.js    # 本地文案引擎（双语、6 语气、11 种结构）
│       │   └── ai.js        # OpenAI 兼容调用 + markdown→HTML
│       ├── data/            # 模板、设置与文档存储
│       ├── util/text.js     # HTML 白名单净化、字数统计等
│       └── store.js         # 本地 JSON 文件读写
├── client/                  # Vue 3 + Vite 前端
│   └── src/
│       ├── styles/          # MD3 设计令牌 (tokens) / 基础 / 组件样式
│       ├── components/      # AppShell 侧边导航、RichEditor、弹窗等
│       ├── views/           # Landing / Generator / Templates / History / Settings
│       ├── router/          # vue-router
│       └── store/app.js     # 轻量全局状态 + toast
```

## 设计说明

- **颜色/字体**：样式令牌位于 `client/src/styles/tokens.css`，使用 MD3 色板与 Geist + Inter 双字体方案；主操作色 `#1A56DB`，柔和阴影 `0 4px 20px rgba(26,86,219,.05)`。
- **圆角**：按 MD3 形状比例取小档——按钮/输入 8px、卡片/面板 12px、大容器/弹窗 16px，胶囊标签 999px（未使用大弧度）。
- **响应式**：≥768px 固定侧边栏；移动端抽屉导航 + 底部 Tab 栏。

## 安全

- 保存的富文本经服务端标签白名单净化（`util/text.js`），剥离 `script/iframe`、事件属性与 `javascript:` URL。
- API Key 仅存于服务端 `server/data/settings.json`，接口返回时始终脱敏。

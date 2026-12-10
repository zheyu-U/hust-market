# 华科校园二手集市

项目仓库见 [zheyu-U/hust-market](https://github.com/zheyu-U/hust-market)。

华中科技大学冰岩黑客松校园赛道作品，产品名暂定。买卖双方可以按分类、物品和所在地查找出售信息或求购帖，通过发帖人选填的 QQ、微信或电话号码联系。发布页始终直接展示分类、所在地、价格和联系方式等完整字段，也可以贴入原话或上传图片，使用 AI 整理草稿后核对发布。

## 项目文档

- [产品需求文档](product/README.md)记录比赛背景、真实群聊中的使用场景、拟定交互和路演验收标准。
- [实现说明](src/README.md)用于记录团队确定的技术方案和代码入口。
- [双人协作与接口约定](docs/collaboration-and-api.md)列出任务归属、共享组件、API 入口和第一次联调的步骤。

## 本地运行

### 本地开发

需要 Node.js 26 或更高版本。在仓库根目录安装依赖后，一条命令可同时启动前端（Vite）和后端（Fastify）：

```sh
npm ci
npm run dev
```

打开终端中 Vite 给出的本地地址（默认 `127.0.0.1:5173`）。`/` 为 V2 独立首页，`/market` 为集市广场。Vite 开发代理把 `/api` 请求转发到 `http://127.0.0.1:3000`，可用 `API_PROXY_TARGET` 修改。联调真实服务时，在 `src/web/.env.local` 设置 `VITE_API_MODE=http`。

演示集市包含 4 件出售物品与 4 条求购需求，覆盖韵苑、紫菘、沁苑和地点待确认；每条帖子都配有 2–3 张真实感照片，详情页支持多图相册切换。其他同学的示例不会混入“我的发布”。可以验收搜索与分类、地区筛选、详情独立链接、分别复制 QQ／微信／电话、出售与求购发布、图片上传、AI 草稿及手动降级和编辑。发布表单支持手动设置分类、物品所在地、价格或预算；QQ、微信、电话号码至少填写一项，并遵循对应格式校验。新建发布明确成功后会生成真实资料卡并播放飞入“我的”动画，随后进入“我的发布”；可跳过动画，减少动态效果时直接显示最终状态。在“我的发布”中点击物品图片可进入编辑页面。关闭状态及旧链接保留通过演示接口回归验证。演示数据的新增与修改只保留在当前页面会话中，刷新页面后重置。

也可以分别启动：`npm run dev:server` 只启动后端，修改服务端源码会自动重启；`npm run dev:web` 只启动前端。开发环境配置复制 `src/server/.env.example` 为 `src/server/.env`。服务默认监听 `127.0.0.1:3000`，接口前缀为 `/api`；例如 <http://127.0.0.1:3000/api/listings>。

安装依赖后运行 `npm test` 可验证前后端。草稿测试使用本地模拟模型服务，无需配置模型凭据。

通过根目录 `npm start` 启动时，可复制根目录 `.env.example` 为 `.env` 调整监听地址、端口、持久化目录和模型配置。`.env` 只保存在本机，不应提交凭据。图片和 SQLite 数据库默认放在根目录的 `data/`，该目录需要持久保留。

草稿使用兼容 Chat Completions 的图文接口。在 `.env` 中设置 `MARKET_MODEL_ENDPOINT`（完整的 `/v1/chat/completions` 地址）、`MARKET_MODEL_NAME`，按服务方要求填写 `MARKET_MODEL_API_KEY`，并可调整 `MARKET_MODEL_TIMEOUT_MS`。未配置、超时或返回内容不可用时，`POST /api/drafts` 返回 `503 MODEL_UNAVAILABLE`，不影响手动填写和发布。

## 比赛部署

在服务器上执行上述安装、构建和启动命令，将 `MARKET_HOST` 设为 `0.0.0.0`，由公网 HTTPS 入口反向代理到 `MARKET_PORT`。反向代理的请求体上限需容纳单张 5 MiB 图片及 multipart 表单开销。HTTPS 环境设置 `MARKET_SECURE_COOKIES=true`，并用进程管理器保持服务运行。部署或升级时保留 `MARKET_DATA_DIR` 指向的目录；重启后帖子和上传图片仍可读取。

服务默认从 `src/web/dist` 读取构建后的页面，可用 `MARKET_WEB_DIR` 指向其他目录。非 `/api` 的 GET 请求会回退到 `index.html`，详情、编辑和个人页可直接打开；`/api` 仍由 Fastify 处理。若该目录不存在，服务只提供 API。公开体验链接尚未配置。

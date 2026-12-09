# 华科校园二手集市

项目仓库见 [zheyu-U/hust-market](https://github.com/zheyu-U/hust-market)。

华中科技大学冰岩黑客松校园赛道作品，产品名暂定。买卖双方可以按分类、物品和所在地查找出售或求购帖，通过帖内的联系方式联系发帖人。发布时可直接填写表单，也可用原话或图片生成草稿，核对后发布。

## 项目文档

- [产品需求文档](product/README.md)记录比赛背景、真实群聊中的使用场景、拟定交互和路演验收标准。
- [实现说明](src/README.md)用于记录团队确定的技术方案和代码入口。
- [双人协作与接口约定](docs/collaboration-and-api.md)列出任务归属、共享组件、API 入口和第一次联调的步骤。

## 本地开发

需要 Node.js 26 或更高版本。在仓库根目录安装依赖并启动 Vite 和 Fastify。

```sh
npm ci
npm run dev
```

打开 Vite 给出的本地地址（默认 `http://127.0.0.1:5173`）。首页位于 `/`，集市广场位于 `/market`。网页默认使用演示数据。联调真实服务时，在 `src/web/.env.local` 设置 `VITE_API_MODE=http` 并重启 Vite。开发代理默认将 `/api` 转发到 `http://127.0.0.1:3000`，可在同一文件中设置 `API_PROXY_TARGET` 覆盖。

演示集市包含 4 件出售物品与 4 条求购需求，覆盖韵苑、紫菘、沁苑和地点待确认；其他同学的示例不会混入“我的发布”。可以验收搜索与分类、地区筛选、详情独立链接、分别复制 QQ／微信／电话、出售与求购发布、图片上传、AI 草稿及手动降级和编辑。发布表单支持手动设置分类、物品所在地、价格或预算；QQ、微信、电话号码至少填写一项，并遵循对应格式校验。新建发布明确成功后会生成真实资料卡并播放飞入“我的”动画，随后进入“我的发布”；可跳过动画，减少动态效果时直接显示最终状态。在“我的发布”中点击物品图片可进入编辑页面。关闭状态及旧链接保留通过演示接口回归验证。演示数据的新增与修改只保留在当前页面会话中，刷新页面后重置。

也可以用 `npm run dev:server` 单独启动后端，或用 `npm run dev:web` 单独启动前端。后端开发进程会在源码修改后自动重启。需要调整后端开发配置时，将 `src/server/.env.example` 复制为 `src/server/.env`。

安装依赖后运行 `npm test` 可验证前后端。草稿测试使用本地模拟模型服务，无需配置模型凭据。

## 比赛部署

在 `src/web/.env.production.local` 中设置 `VITE_API_MODE=http`。Vite 构建时读取该配置，比赛页面通过同源 `/api` 读写服务端数据，发布的帖子可从其他设备访问。

将根目录的 `.env.example` 复制为 `.env`，设置 `MARKET_HOST=0.0.0.0` 和 `MARKET_SECURE_COOKIES=true`，按需调整 `MARKET_PORT` 和 `MARKET_DATA_DIR`。在服务器的仓库根目录安装依赖、构建并启动。

```sh
npm ci
npm run build
npm start
```

用进程管理器保持服务运行，并将公网 HTTPS 入口反向代理到 `MARKET_PORT`。代理的请求体上限需容纳单张 5 MiB 图片及 multipart 表单开销。SQLite 数据库和上传图片默认保存在根目录的 `data/`，部署和升级时应保留 `MARKET_DATA_DIR` 指向的目录。

服务默认从 `src/web/dist` 提供构建后的页面，可用 `MARKET_WEB_DIR` 指定其他构建目录。页面路由回退到 `index.html`，详情、编辑和个人页都可通过链接直接打开。若构建目录缺少 `index.html`，服务只提供 API。

上线前按产品文档检查跨设备访问，并在重启服务后确认帖子和图片仍可读取。 [路演与验收](product/README.md#路演与验收)

公开体验链接尚未配置。

## 图文草稿配置

开发后端读取 `src/server/.env`，比赛部署的 `npm start` 读取根目录的 `.env`。在对应文件中设置 `MARKET_MODEL_ENDPOINT`（兼容 Chat Completions 的完整地址，例如以 `/v1/chat/completions` 结尾）、`MARKET_MODEL_NAME`，以及服务方要求的 `MARKET_MODEL_API_KEY`。可用 `MARKET_MODEL_TIMEOUT_MS` 调整超时。包含凭据的 `.env` 文件应保留在本机。

未配置模型、请求超时或模型返回内容不可用时，`POST /api/drafts` 返回 `503 MODEL_UNAVAILABLE`，发布页保留原文和图片供手动填写。比赛前用实际配置的模型验证图片草稿。

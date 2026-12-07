# 华科校园二手集市

项目仓库见 [zheyu-U/hust-market](https://github.com/zheyu-U/hust-market)。

华中科技大学冰岩黑客松校园赛道作品，产品名暂定。买卖双方可以按物品和交易区域查找出售信息或求购帖，通过 QQ 联系发帖人。发布时可以贴入原话或上传图片，核对草稿后再发布。

## 项目文档

- [产品需求文档](product/README.md)记录比赛背景、真实群聊中的使用场景、拟定交互和路演验收标准。
- [实现说明](src/README.md)用于记录团队确定的技术方案和代码入口。
- [双人协作与接口约定](docs/collaboration-and-api.md)列出任务归属、共享组件、API 入口和第一次联调的步骤。

## 运行与部署

### 本地开发

需要 Node.js 26 或更高版本。在仓库根目录安装依赖、构建并启动服务端：

```sh
npm ci
npm run build
npm start
```

开发时使用 `npm run dev:server`，修改服务端源码会自动重启；开发环境配置复制 `src/server/.env.example` 为 `src/server/.env`。服务默认监听 `127.0.0.1:3000`，接口前缀为 `/api`；例如 <http://127.0.0.1:3000/api/listings>。

安装依赖后运行 `npm test` 可验证帖子、图片和草稿接口。草稿测试使用本地模拟模型服务，无需配置模型凭据。

通过根目录 `npm start` 启动时，可复制根目录 `.env.example` 为 `.env` 调整监听地址、端口、持久化目录和模型配置。`.env` 只保存在本机，不应提交凭据。图片和 SQLite 数据库默认放在根目录的 `data/`，该目录需要持久保留。

草稿使用兼容 Chat Completions 的图文接口。在 `.env` 中设置 `MARKET_MODEL_ENDPOINT`（完整的 `/v1/chat/completions` 地址）、`MARKET_MODEL_NAME`，按服务方要求填写 `MARKET_MODEL_API_KEY`，并可调整 `MARKET_MODEL_TIMEOUT_MS`。未配置、超时或返回内容不可用时，`POST /api/drafts` 返回 `503 MODEL_UNAVAILABLE`，不影响手动填写和发布。

### 比赛部署

在服务器上执行上述安装、构建和启动命令，将 `MARKET_HOST` 设为 `0.0.0.0`，由公网 HTTPS 入口反向代理到 `MARKET_PORT`。反向代理的请求体上限需容纳单张 5 MiB 图片及 multipart 表单开销。HTTPS 环境设置 `MARKET_SECURE_COOKIES=true`，并用进程管理器保持服务运行。部署或升级时保留 `MARKET_DATA_DIR` 指向的目录；重启后帖子和上传图片仍可读取。

当前仓库提供 API 服务，网页端和公开体验链接尚未接入；联调方式见[双人协作与接口约定](docs/collaboration-and-api.md)。

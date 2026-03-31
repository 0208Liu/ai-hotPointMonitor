# AI 热点监控工具

## 项目介绍

AI 热点监控工具是一款基于 Express 5 + React 19 + OpenRouter + Socket.io 开发的全栈应用，能够自动从多个信息源聚合抓取热点内容，利用 AI 进行真假识别和相关性分析，并通过 WebSocket 实时推送和邮件通知用户。

### 核心能力

1. **关键词监控** — 配置监控关键词，支持激活/暂停
2. **AI 智能分析** — 自动从 8+ 数据源抓取内容，利用 AI 进行查询扩展、真假识别、相关性分析和智能摘要
3. **多维度筛选排序** — 按来源、重要性、时间范围筛选，按热度、相关性、时间排序
4. **全网搜索** — 输入关键词从多个数据源聚合搜索
5. **实时通知** — WebSocket 实时推送 + 邮件通知
6. **Agent Skills 技能包** — 安装后在 Cursor、VSCode Copilot、Claude Code 中直接使用

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 19 + Vite + TailwindCSS | 响应式科技感 UI |
| 后端 | Node.js + Express 5 | 轻量级 API 服务 |
| 数据库 | SQLite + Prisma | 轻量存储、ORM |
| AI 服务 | OpenRouter API | 热点验证、内容分析 |
| 定时任务 | node-cron | 定时热点抓取 |
| 实时通信 | Socket.io | 浏览器推送 |
| 邮件 | Nodemailer | 邮件通知 |

## 数据源

| 来源 | 方式 | 说明 |
|------|------|------|
| 网页搜索 | Bing/Google 爬虫 | 无需 API，控制频率 |
| Twitter/X | twitterapi.io | 官方 API 接口 |
| HackerNews | 公开 API | 技术热点 |
| 搜狗 | 爬虫 | 中文搜索引擎 |
| B站 | 爬虫 | 中文视频平台 |
| 聚合处理 | 多源去重 + AI 分析 | 确保信息质量 |

## 快速运行

> 详细教程请参考 [本地运行指南](docs/LOCAL_SETUP.md)

### 前置条件

- Node.js ≥ 18（推荐 20 LTS）
- 一个 [OpenRouter API Key](https://openrouter.ai/settings/keys)（必需，用于 AI 分析）

### 1. 克隆并安装依赖

```bash
git clone https://github.com/0208Liu/ai-hotPointMonitor.git
cd ai-hotPointMonitor

# 后端
cd server
npm install
npx prisma generate
npx prisma db push

# 前端
cd ../client
npm install
```

### 2. 配置环境变量

```bash
cp server/.env.example server/.env
```

编辑 `server/.env`，至少填入 OpenRouter API Key：

```bash
OPENROUTER_API_KEY=sk-or-v1-你的key
# Twitter API Key（可选）
TWITTER_API_KEY=你的key

# 邮件发件配置（可选，若要邮件通知则必填）
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=你的邮箱@qq.com
SMTP_PASS=你的邮箱SMTP授权码
```

> 邮件通知收件人不再写死在 `.env`。请在前端通知面板中填写并保存收件邮箱。  
> 若收件邮箱为空，系统不会发送邮件。

### 3. 启动服务（两个终端）

```bash
# 终端 1：启动后端（端口 3001）
cd server && npm run dev

# 终端 2：启动前端（端口 5173）
cd client && npm run dev
```

访问 **http://localhost:5173** ，输入关键词即可开始监控热点 🔥

### 扫描与邮件通知规则（重要）

- `立即扫描` 触发的是后台任务；任务完成后通过 WebSocket 推送 `scan_complete` 通知
- 同一时刻只允许一个手动扫描任务，重复点击会提示“正在扫描中”
- 仅当收件邮箱已填写，且新增热点满足以下任一条件时发送邮件：
  - 重要性为 `high` 或 `urgent`
  - 相关性分数 `>= 80`
- 如果你停用/删除了全部监控词，前端会自动退出“扫描中”状态

| 服务 | 地址 |
|------|------|
| 前端页面 | http://localhost:5173 |
| 后端 API | http://localhost:3001 |
| 数据库管理 | `cd server && npx prisma studio`（可选） |

更多细节请查看 [本地运行指南](docs/LOCAL_SETUP.md)。

## 项目结构

```
hotpoint-monitor/
├── docs/                    # 文档目录
├── server/                  # 后端服务
│   ├── src/
│   │   ├── routes/         # API 路由
│   │   ├── services/       # 业务逻辑（搜索、AI、通知等）
│   │   ├── jobs/           # 定时任务
│   │   └── utils/          # 工具函数
│   └── prisma/             # 数据库 ORM
├── client/                  # 前端应用
│   └── src/
│       ├── components/     # UI 组件
│       ├── services/       # API 调用
│       └── utils/          # 工具函数
└── skills/                  # Agent Skills 技能包
```

## License

MIT

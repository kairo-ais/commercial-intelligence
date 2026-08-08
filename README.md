# 商业情报收集与机会判断系统

一个本地优先的商业情报工作台，用于长期收集原始证据、区分事实与判断、验证市场假设，并把信号转化为可评分的商业机会。

当前 seed 项目研究 Gender Expression 消费市场，但数据模型以 `ResearchProject` 为顶层隔离，可继续扩展医疗、跨境、银发、宠物或 AI 等研究项目。

> 初始记录全部标注为 **DEMO DATA**，来源链接均为 `example.com/demo`，不代表真实市场结论或平台政策。

## 功能

- 高密度 Dashboard：情报量、机会、假设、风险、重复信号和最近新增
- 用户原话、产品、竞品、内容、KOL、平台风险、假设和机会八类数据库
- 原始来源、永久原话、标签、类型化判断和任意条目关联
- 产品机会评分、KOL 合作优先级、2–5 个竞品横向对比
- 假设正反证据和人工验证记录
- 规则式周报，不调用 AI API
- 全局搜索、表格筛选排序、重要性行内编辑和 CSV 导出
- CSV 批量导入、版本化 JSON 全库备份与恢复
- 桌面端优先，同时支持手机浏览

## 环境要求

- Node.js 20 或更高版本（开发时使用 Node.js 24.19）
- npm
- Windows、macOS 或 Linux

系统不需要外部数据库、账号、密码或云服务。

## 安装

```bash
npm install
npm run db:init
npm run db:seed
```

数据库连接配置位于 `.env`：

```dotenv
DATABASE_URL="file:./dev.db"
```

Prisma 会把该相对路径解析为 `prisma/dev.db`。

## 启动

开发模式：

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。开发脚本使用 Webpack，避免部分 Windows 环境中 Turbopack 持续高 CPU 的问题。

生产模式：

```bash
npm run build
npm start
```

如 3000 端口已被占用：

```bash
npm run dev -- -p 3001
```

## 数据库

- Prisma schema：`prisma/schema.prisma`
- SQLite 文件：`prisma/dev.db`
- 迁移：`prisma/migrations/`
- 演示数据：`prisma/seed.ts`

常用命令：

```bash
npm run db:init       # 应用尚未执行的迁移
npm run db:seed       # 重建本项目的 DEMO DATA，不删除真实记录
npm run db:studio     # 使用 Prisma Studio 查看数据库
npm run db:reset      # 删除全部本地数据、重跑迁移和 seed
```

`db:reset` 会删除全部本地数据，执行前必须先下载 JSON 备份。

## 备份与恢复

进入“数据管理”：

1. 点击“一键下载 JSON 备份”。
2. 将下载的 `.json` 文件保存在独立位置。
3. 恢复时选择该文件并勾选替换确认。
4. 系统会先把当前数据库保存到项目的 `backups/` 目录，再执行恢复。

备份包含项目、条目、所有业务表、来源、标签、关系、判断、验证记录和周报，并带有 `schemaVersion`。不要恢复来源不可信或被手工修改的 JSON 文件。

## 导入与导出 CSV

进入“数据管理”，选择数据库类型，然后下载对应模板。模板使用中文列名，也接受表单使用的英文字段名。

导入流程：

1. 保留模板表头并按行填写数据。
2. 用户原话至少填写名称、平台、原始链接和用户原话。
3. 标签使用英文逗号分隔。
4. 选择 CSV 后执行导入；每行独立校验，页面会显示成功数和错误行。

各数据库列表页的“导出当前结果”会导出当前搜索、标签和 DEMO 筛选后的记录，并保留原始来源链接。

## 事实与判断规则

- `用户原话`：原始文本存储在 `originalText`，不会被翻译或摘要覆盖。
- `事实`：应关联可访问的原始来源。
- `推断`：分析者对证据的解释，不等同于事实。
- `假设`：尚待验证的商业判断。
- `已验证结论`：应有验证记录或关联证据支持。
- 所有“是否”字段支持“未知”，不会把缺失数据解释为“否”。

## 质量检查

```bash
npm test
npm run lint
npm run build
node scripts/smoke.mjs
```

浏览器 smoke 需要先启动应用，并在首次执行时安装 Chromium：

```bash
npx playwright install chromium
```

## 常见错误

### PowerShell 禁止执行 npm.ps1

使用 `npm.cmd` 代替 `npm`，例如：

```powershell
npm.cmd install
npm.cmd run dev
```

不需要修改系统执行策略。

### Prisma 报 EPERM 或数据库被占用

先停止正在运行的 Next.js 服务，再执行 `npx prisma generate`、迁移或依赖升级。SQLite 只适合当前本地单用户模式。

### 页面没有显示刚录入的数据

确认访问的是本项目启动的端口，并刷新页面。所有数据库页面均使用动态服务端渲染，不依赖构建时缓存。

### JSON 恢复失败

确认文件由本系统导出且 `schemaVersion` 为 `1`。失败时当前数据不会被部分提交；恢复前快照位于 `backups/`。

## 下一阶段建议

1. 增加来源网页的手工快照或附件归档，降低链接失效风险。
2. 增加研究项目切换界面，目前数据模型已支持多项目。
3. 为 CSV 导入增加字段映射预览和后台导入历史。
4. 接入可选 AI 服务，但只允许生成独立摘要和候选标签，禁止覆盖原文。
5. 数据量显著增长后，将 `searchText` 迁移到 SQLite FTS5。
6. 需要云端协作时再引入认证、权限、PostgreSQL 和对象存储。

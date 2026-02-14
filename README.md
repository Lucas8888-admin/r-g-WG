## 可编辑博客（Astro + Cloudflare Pages）

这是一个使用 Astro 构建的轻量博客原型，数据存储在 Cloudflare D1。

### 功能亮点

- **D1 可编辑**：文章内容存储在 Cloudflare D1
- **管理面板**：新增、编辑、删除文章
- **现代 UI**：响应式布局与舒适的排版

### 本地开发

1. 安装依赖
2. 登录 Cloudflare 并创建 D1 数据库
3. 在 `wrangler.toml` 中填入 `database_id`

```bash
npm install
npm run dev
```

### 部署到 Cloudflare Pages

1. 绑定仓库到 Cloudflare Pages
2. 构建命令：`npm run build`
3. 输出目录：`dist`
4. 在 Pages 项目里添加 D1 绑定：`DB`
5. 将 `wrangler.toml` 中的 `database_id` 替换为你自己的 D1 ID

### 说明

- 首次访问会自动创建数据表并写入示例文章。
- D1 不支持 MySQL 直连，如果要继续用 MySQL，需要改为外部 API 服务。

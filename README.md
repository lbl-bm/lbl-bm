# Byron

[Home](https://lbl-bm.github.io/lbl-bm/) · [Resume](https://lbl-bm.github.io/lbl-bm/about/) · [Portfolio](https://lbl-bm.github.io/lbl-bm/portfolio/) · [Blog](https://lbl-bm.github.io/lbl-bm/blog/)

前端、个人产品与 AI 应用。站内包含 Personal NotebookLM、social-weapp、Spotifyse 的实际界面，以及可以拖动的 Liquid Glass 实验。

网站从本仓库独立构建。博客正文位于 `src/content/posts/`，`draft: false` 的 Markdown 文件会生成静态文章和 RSS 条目。旧博客的两篇公开模板示例保留了 Fuwari 署名，视频草稿仅存于源码。第三方许可见 `notices/` 与 `public/assets/`。

使用 Node.js 24，运行 `npm ci` 安装依赖，`npm run dev` 在本地预览，`npm run build` 生成并校验 `dist/`。推送到 main 后由 GitHub Actions 发布至 GitHub Pages。

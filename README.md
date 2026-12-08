# 星槎手记 · Xingcha Notes

一个纯静态的个人博客，同一份内容，三种气质：**科技 / 古风 / 简约**。
没有构建步骤、没有框架、没有外部依赖，克隆下来双击 `index.html` 就能看。

**线上地址：<https://yiliya202.github.io/xingcha-notes/>**

![三套主题](assets/img/preview.png)

## 特性

- **三套主题**，右上角切换，自动记住选择；也支持 `?theme=guofeng` 直接指定
- **键盘切换**：按 `1` / `2` / `3` 在科技、古风、简约之间跳转
- 响应式布局，手机、平板、桌面都可用
- 首页标签筛选 + 关键词搜索（纯前端，无需后端）
- 文章页：自动目录、阅读进度条、上一篇 / 下一篇、代码一键复制
- 科技主题下有缓慢呼吸的星空画布；三套主题各有独立的字体、色彩与装饰
- 尊重 `prefers-reduced-motion`，对动画敏感的用户不会被干扰
- 零依赖、零构建，适合直接托管在 GitHub Pages

## 本地预览

直接双击 `index.html` 即可。若想更接近线上环境，可以起一个静态服务器：

```bash
# 任选其一
python -m http.server 8000
npx serve .
```

然后打开 <http://localhost:8000>。

> 说明：文章列表和正文由 `assets/js/data.js` 渲染，因此直接以 `file://` 打开也能正常工作。

## 目录结构

```
.
├── index.html            # 首页：首屏、文章列表、关于
├── post.html             # 文章页（?id=slug）
├── 404.html              # 404 页面
├── assets/
│   ├── css/style.css     # 全部样式与三套主题变量
│   ├── js/data.js        # ★ 站点信息 + 全部文章内容
│   ├── js/app.js         # 渲染、主题、搜索、目录、进度条
│   └── img/favicon.svg
├── .nojekyll             # 让 GitHub Pages 跳过 Jekyll
└── README.md
```

## 改成你自己的

90% 的修改只需要动 `assets/js/data.js`：

1. **站点信息**：`SITE` 里的 `name`、`author`、`email`、`github`、`tagline`、`about`、`facts`、`socials`
2. **文章**：`POSTS` 数组，每篇包含
   - `slug`：URL 标识，如 `my-first-post`
   - `title` / `date` / `read`（分钟）/ `tags` / `excerpt`
   - `content`：正文 HTML，支持 `<h2>` `<h3>` `<p>` `<ul>` `<blockquote>` `<pre><code>`
3. **首页标题与描述**：`index.html` 里的 `<title>`、`<meta name="description">`
4. **图标**：替换 `assets/img/favicon.svg`

新增文章时，把对象放进 `POSTS` 数组最前面（首页按数组顺序展示，第一篇会作为大卡片）。

## 发布到 GitHub Pages

本仓库已经启用 Pages（`main` 分支 / 根目录），**每次 push 后会自动重新构建**，约一分钟生效：

> <https://yiliya202.github.io/xingcha-notes/>

如果要迁移到自己的仓库：

1. 新建一个公开仓库（例如 `xingcha-notes`）
2. 把本目录全部文件推送到 `main` 分支
3. 仓库 **Settings → Pages**，Source 选择 `Deploy from a branch`，分支 `main`、目录 `/ (root)`
4. 等一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`

因为所有链接都是相对路径，放在仓库子路径下也能正常工作（不需要改任何配置）。

## 许可

代码可自由使用与修改；文章内容版权归作者所有。

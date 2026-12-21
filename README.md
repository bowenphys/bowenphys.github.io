# Bowen Academic Site (Hexo)

个人学术网站源码，定位为「学术主页 + 科研历程博客」。站点使用项目内的 `themes/bowen` 主题层，保留 Butterfly 子模块作为历史资产，不需要修改主题子模块即可维护和部署。

## 本地开发

```bash
npm ci
npm run server
```

默认地址：`http://localhost:4000`

## 常用命令

```bash
# 生成论文数据（从 data/publications.bib）
npm run build:publications

# 完整构建（含论文数据生成）
npm run build

# 清理缓存
npm run clean
```

## 双语结构

- 中文页面：`source/<page>/index.md`
- 英文页面：`source/en/<page>/index.md`
- 菜单中的语言按钮会在中英文之间自动切换。

## 设计与编辑入口

- `themes/bowen/layout/`：公共 shell、首页、文章、页面、归档等 Pug 布局。首页的中文与英文内容均在服务端直接输出。
- `themes/bowen/source/css/bowen.css`：暖白 / 墨黑 / 钴蓝设计系统，含响应式排版、深浅模式、键盘焦点和 reduced-motion 降级。
- `themes/bowen/source/js/bowen.js`：主题切换、移动导航、站内搜索与首屏晶格的轻微交互。
- `source/_data/profile.yml`：姓名、机构、联系信息与四个研究方向的双语文案。
- `source/_posts/` 与 `source/<page>/index.md`：文章和内页正文，保持原有入口与 URL。

`build:dashboard` 与 `lab_dashboard.yml` 仍可单独运行以兼容旧资料，但已从默认 `build` / `server` 前置流程移除；新首页不读取旧控制台数据。

## 论文列表维护

1. 编辑 `data/publications.bib`
2. 执行 `npm run build:publications`
3. 页面 `source/publications/index.md` 与 `source/en/publications/index.md` 自动读取生成数据

## 自动部署

- 分支：`main`（源码）
- 发布分支：`gh-pages`（静态站点）
- 工作流：`.github/workflows/deploy.yml`

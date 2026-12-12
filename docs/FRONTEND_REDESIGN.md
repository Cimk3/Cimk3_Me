# 个人站前端改版说明

本次只改了本地前端。更新了中英文站点文案和筛选样式。未移动目录、增加依赖或更改 Hash 路由、构建配置与线上部署。原有 `dist` 保持不变。

## 访客会看到什么

- 桌面导航移到顶部，宽度不超过 1000px 时使用右侧抽屉。灵感画廊和 Sparks 仍归在「灵感」下。音乐、下一首、背景、强调色、明暗模式和语言按钮常驻顶栏。
- 点击蓝粉双色按钮切换强调色，勾选标记表示当前颜色。默认蓝色，可与浅色、深色自由组合。浏览器分别保存 `accent` 和 `theme`。插画、头像、封面和背景素材保持原色。
- 首页改为黑白排版配蓝色水彩插画。姓名移到导航和主标题，原简介末尾的邀请语可直接打开「联系我」。近期推荐和精选入口保持不变。最近动态默认显示三条，支持展开全部并跳到具体项目。
- 首屏分步出现。列表随滚动首次进入视口时淡入上移，回滚不重播。支持滚动时间轴的浏览器还会轻微移动插画。文章和小说正文不逐段播放动效。系统开启「减少动态效果」时关闭过渡，背景视频不自动播放。

- 项目页可按技术筛选，展开细节不会拉伸推荐封面。文章页将归档放在前面，专题在桌面右侧、手机列表下方。阅读页会合并完全重复的标题，并在当前筛选范围内推荐相邻文章。

## 后续维护

| 要调整的内容 | 位置 |
| --- | --- |
| 配色、字体、页面宽度和动效 | `src/styles/index.css` |
| 导航、移动菜单和工具按钮 | `src/layouts/MainLayout.vue` |
| 首屏与推荐、精选和动态 | `src/views/HomeView.vue`、`src/components/HomeDiscover.vue` |
| 滚动渐入指令 | `src/utils/reveal.js`，在 `src/main.js` 注册 |
| 年份与技术筛选 | `src/components/CatalogFilter.vue`，复用 Element Plus 下拉框 |
| 项目与文章页 | `src/views/ProjectView.vue`、`BlogView.vue`、`BlogPostView.vue` |
| 项目和专题插画 | `src/components/CatalogArt.vue` 按 ID 选用 `src/assets/catalog-art.webp` 中的 AI 插画。文章归档使用纯文字列表，不加载单篇封面。 |
| 新增主视觉与导航缩略图 | `public/images/portrait-blue.webp`、`public/images/layout-head-small.webp` |

主视觉由 AI 参考原头像生成，导航缩略图来自 `LayoutHead.png`。原图均保留。简介仍编辑 `public/data/profile.json`。以姓名结尾的纯文本首标题用于首页大标题，末尾纯文本三级标题用作联系按钮。其余 Markdown 正常显示。更多内容维护见[原说明](CONTENT_MAINTENANCE.md)。

## 本地预览与发布

在 `cimk3_me_view` 运行 `npm run serve`。执行 `npm test` 可复查测试。运行 `npm run build -- --dest ../preview-local` 可将验证产物单独输出到新的预览目录。

正式发布时沿用原部署方式，同步更新入口 HTML、带哈希的 JS/CSS 和两张新图片。若站点缓存入口 HTML，发布后检查缓存是否更新。

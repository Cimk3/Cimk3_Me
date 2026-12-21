import { createI18n } from 'vue-i18n'

export const messages = {
  zh: {
    blog: { topics: '按专题浏览', archive: '文章归档', search: '搜索文章', searchPlaceholder: '搜索标题或摘要', category: '分类', year: '年份', allCategories: '全部分类', allYears: '全部年份', reset: '重置', noResults: '没有找到符合条件的文章', resultCount: '{count} 篇文章', topicCount: '{count} 项内容', back: '返回全部文章', topicMissing: '没有找到这个专题', categories: { technical: '技术', essay: '随笔', announcement: '公告' }, kinds: { post: '文章', project: '项目', resource: '资源合集' } },
    menu: { home: '主页', project: '项目', blog: '文章', inspiration: '灵感', inspirationGallery: '灵感画廊', sparks: 'Sparks', works: '作品集', resources: '资源', connect: '联系我' },
    tooltip: { next: '下一首', theme: '切换明暗模式', pink: '切换为粉色强调色', blue: '切换为蓝色强调色', lang: '切换语言', background: '切换背景', play: '播放音乐', pause: '暂停音乐', menu: '打开菜单', closeMenu: '关闭菜单' },
    msg: { copied: '已复制', copyFailed: '复制失败，请选中联系方式手动复制。', open: '打开链接', back: '返回', noPrev: '已是第一章', noNext: '已是最后一章', retry: '重试', close: '关闭', empty: '暂时没有内容', loading: '正在加载', chineseBody: '正文为中文。', saveFailed: '设置已生效，但未能保存，下次打开可能需要重新选择。' },
    home: { featured: '从这里开始', featuredIntro: '一个小工具、一篇自我介绍，还有我的第一本修仙小说。', recent: '最近更新', allUpdates: '展开全部', fewerUpdates: '收起', recentIntro: '新项目、小说更新和网站改动都记在这里。', project: '项目', post: '文章', work: '小说', current: '近期推荐', viewProject: '查看项目' },
    sparks: { empty: '还没有发布 Spark。' },
    chapter: { directory: '返回目录', navigation: '章节切换', previous: '上一章', next: '下一章' },
    novel: { guide: '阅读前说明', genre: '题材', relation: '和另一篇的关系', order: '先读哪篇', available: '站内已收录 {count} 章正文', latest: '最新一章：{title}', guideUpdated: '阅读说明更新于', start: '从正文开始', related: '读另一篇' },
    project: {
      details: '项目细节', scenario: '为什么做', experience: '怎么用', tradeoff: '开发笔记',
      updates: '更新记录', highlights: '功能亮点', approach: '制作方式', source: '查看源码', website: '官网',
      christmasCover: '飘雪的小镇里，圣诞老人和驯鹿笑着打招呼',
      demo: '在线试玩', technologies: '所用技术', allTechnologies: '全部技术', ironRainCover: '《代号：铁雨》封面，雨夜林中，一名身披雨衣的人望向亮着红灯的地下入口'
    },
    resources: {
      intro: '这里收了些学前端、写代码和做游戏模组时用得上的文档和工具。',
      search: '搜索专题或资源', searchInside: '在当前专题中搜索', all: '全部', study: '学习', game: '游戏',
      count: '{count} 个资源', updated: '整理于 {date}', view: '查看合集', open: '打开链接', back: '返回全部专题',
      external: '资源链接会在新标签页中打开。', noResults: '没有找到匹配的资源', clear: '清空搜索', reset: '重置筛选',
      searchResults: '找到 {count} 个资源', belongsTo: '所属合集', empty: '这个合集暂时没有资源', noCollections: '暂时没有资源合集',
      notFound: '没有找到这个合集', notFoundText: '链接可能已变更，可以返回查看其他专题。',
      types: { documentation: '文档', tool: '工具', sample: '示例' },
      languages: { zh: '中文', en: 'English' }, editions: { bedrock: 'Minecraft 基岩版', java: 'Minecraft Java 版' }
    },
    contact: { email: '邮箱', qq: 'QQ', wechat: '微信', xiaohongshu: '小红书', github: 'GitHub', gitee: 'Gitee', copy: '复制{label}' },
    music: { loading: '歌单正在加载，请稍候。', empty: '歌单为空，暂时无法播放。', listFailed: '歌单加载失败，请点击音乐按钮重试。', playFailed: '音乐播放失败，请点击播放重试。', blocked: '浏览器暂未允许播放，请再次点击播放。', resourceFailed: '当前音频无法加载，请重试或切换下一首。' },
    error: { title: '加载失败', network: '网络连接失败，请检查网络后重试。', notFound: '请求的内容不存在。', http: '内容加载失败（HTTP {status}），请稍后重试。', json: '内容数据格式错误，请稍后重试。', unknown: '内容加载失败，请重试。' }
  },
  en: {
    blog: { topics: 'Topics', archive: 'Archive', search: 'Search articles', searchPlaceholder: 'Search titles or summaries', category: 'Category', year: 'Year', allCategories: 'All categories', allYears: 'All years', reset: 'Reset', noResults: 'No matching articles', resultCount: 'No articles | {count} article | {count} articles', topicCount: 'No items | {count} item | {count} items', back: 'All articles', topicMissing: 'Topic not found', categories: { technical: 'Tech', essay: 'Essays', announcement: 'News' }, kinds: { post: 'Article', project: 'Project', resource: 'Resource collection' } },
    menu: { home: 'Home', project: 'Projects', blog: 'Blog', inspiration: 'Inspiration', inspirationGallery: 'Gallery', sparks: 'Sparks', works: 'Works', resources: 'Resources', connect: 'Contact' },
    tooltip: { next: 'Next track', theme: 'Toggle dark mode', pink: 'Switch to pink accents', blue: 'Switch to blue accents', lang: 'Switch language', background: 'Toggle background', play: 'Play music', pause: 'Pause music', menu: 'Open menu', closeMenu: 'Close menu' },
    msg: { copied: 'Copied', copyFailed: 'Could not copy. Select the contact details and copy them manually.', open: 'Open link', back: 'Back', noPrev: 'First chapter', noNext: 'Last chapter', retry: 'Retry', close: 'Close', empty: 'No content yet', loading: 'Loading', chineseBody: 'The body text is in Chinese.', saveFailed: 'Your setting is active but could not be saved. You may need to select it again next time.' },
    home: { featured: 'Start here', featuredIntro: 'A tool I built, a short introduction and my first cultivation novel.', recent: 'Recent updates', allUpdates: 'Show all updates', fewerUpdates: 'Show less', recentIntro: 'New releases and changes to the site.', project: 'Project', post: 'Article', work: 'Fiction', current: 'Featured', viewProject: 'View project' },
    sparks: { empty: 'No sparks published yet.' },
    chapter: { directory: 'Back to contents', navigation: 'Chapter navigation', previous: 'Previous chapter', next: 'Next chapter' },
    novel: { guide: 'Before you read', genre: 'Genre', relation: 'How the stories connect', order: 'Where to start', available: '{count} story chapters available', latest: 'Latest chapter · {title}', guideUpdated: 'Reading guide updated', start: 'Start the story', related: 'Read the other story' },
    project: {
      details: 'Project details', scenario: 'Why I built it', experience: 'How it works', tradeoff: 'Development notes',
      updates: 'Updates', highlights: 'Highlights', approach: 'How it was made', source: 'Source code', website: 'Website',
      christmasCover: 'Santa waves beside a smiling reindeer in a snowy village',
      demo: 'Play online', technologies: 'Technologies', allTechnologies: 'All technologies', ironRainCover: 'Operation // Iron Rain cover art showing a hooded figure facing a red-lit bunker in a rain-soaked forest'
    },
    resources: {
      intro: 'Docs and tools for learning web development, writing code and making game mods.',
      search: 'Search topics or resources', searchInside: 'Search this collection', all: 'All', study: 'Learning', game: 'Games',
      count: 'No resources | {count} resource | {count} resources', updated: 'Updated {date}', view: 'View collection', open: 'Open link', back: 'All collections',
      external: 'Resource links open in a new tab.', noResults: 'No matching resources', clear: 'Clear search', reset: 'Reset filters',
      searchResults: 'No matching resources | {count} resource found | {count} resources found', belongsTo: 'Collection', empty: 'No resources in this collection yet', noCollections: 'No collections yet',
      notFound: 'Collection not found', notFoundText: 'The link may have changed. Explore the other collections instead.',
      types: { documentation: 'Documentation', tool: 'Tool', sample: 'Samples' },
      languages: { zh: 'Chinese', en: 'English' }, editions: { bedrock: 'Minecraft Bedrock Edition', java: 'Minecraft Java Edition' }
    },
    contact: { email: 'Email', qq: 'QQ', wechat: 'WeChat', xiaohongshu: 'Xiaohongshu', github: 'GitHub', gitee: 'Gitee', copy: 'Copy {label}' },
    music: { loading: 'The playlist is loading. Please wait.', empty: 'The playlist is empty.', listFailed: 'Could not load the playlist. Click the music button to retry.', playFailed: 'Playback failed. Click Play to retry.', blocked: 'The browser has not allowed playback. Click Play again.', resourceFailed: 'This audio could not be loaded. Retry or choose the next track.' },
    error: { title: 'Loading failed', network: 'Could not connect. Check your connection and retry.', notFound: 'The requested content was not found.', http: 'Could not load content (HTTP {status}). Please retry later.', json: 'The content data has an invalid format. Please retry later.', unknown: 'Could not load content. Please retry.' }
  }
}

let savedLocale
try { savedLocale = localStorage.getItem('holiday.locale') } catch { /* Storage may be unavailable. */ }
const i18n = createI18n({ legacy: false, locale: savedLocale === 'zh' ? 'zh' : 'en', fallbackLocale: 'zh', messages })
export default i18n

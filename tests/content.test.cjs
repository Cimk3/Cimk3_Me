const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { validateContent } = require('../scripts/check-content.cjs')

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cimk3-content-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  async function write(file, data) {
    const target = path.join(root, 'public', file)
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.writeFile(target, typeof data === 'string' ? data : JSON.stringify(data))
  }
  const post = { slug: 'hello', title: '你好', summary: '摘要', date: '2026-11-10T08:00:00+08:00', md: '/blog/hello.md', en: { title: 'Hello', summary: 'Summary' } }
  await write('data/profile.json', { name: 'Test', avatar: '/images/avatar.png', zh: { slogan: '你好', desc: '简介' }, en: { slogan: 'Hi', desc: 'About' } })
  await write('data/home.json', { featured: [], updates: [] })
  await write('data/resources.json', { collections: [] })
  for (const list of ['projects', 'inspirations', 'works', 'contacts', 'music', 'sparks', 'topics']) await write(`data/${list}.json`, [])
  await write('data/posts.json', [post])
  await write('blog/hello.md', '# Hello\n\n![image](/images/avatar.png)')
  await write('images/avatar.png', 'fixture')
  return { root, write, post, check: () => validateContent(root) }
}

test('optional English article bodies must point to a local Markdown file', async t => {
  const f = await fixture(t)
  f.post.en.md = '/blog/hello.en.md'
  await f.write('data/posts.json', [f.post])
  assert.match((await f.check()).errors.join('\n'), /hello\.en\.md/)
  await f.write('blog/hello.en.md', 'English text')
  assert.deepEqual((await f.check()).errors, [])
})

test('all published articles, chapters, inspirations and Sparks have separate English editions', async () => {
  const root = path.join(__dirname, '..', 'public')
  const read = async file => JSON.parse(await fs.readFile(path.join(root, file), 'utf8'))
  const entries = []
  for (const name of ['posts', 'inspirations', 'sparks']) entries.push(...await read('data/' + name + '.json'))
  for (const { id } of await read('data/works.json')) {
    const book = await read('works/' + id + '.json')
    for (const ch of book.chapters) entries.push({ ...ch, md: `/chapters/${id}/${ch.id}.md` })
  }
  const editions = new Set()
  for (const item of entries) {
    if (item.title) assert.ok(item.en?.title, item.md)
    assert.ok(item.en?.md, item.md)
    assert.ok(!editions.has(item.en.md), item.en.md)
    editions.add(item.en.md)
    const original = await fs.readFile(path.join(root, item.md), 'utf8')
    const translation = await fs.readFile(path.join(root, item.en.md), 'utf8')
    assert.notEqual(translation.trim(), original.trim(), item.md)
    assert.match(translation, /[a-zA-Z]{3,}/, item.md)
  }
})

test('valid static content and external Markdown links pass', async t => {
  const f = await fixture(t)
  await f.write('blog/hello.md', '[external](https://example.com/a.png)\n![image](/images/avatar.png)')
  assert.deepEqual((await f.check()).errors, [])
})

test('reports invalid JSON and continues collecting other errors', async t => {
  const f = await fixture(t)
  await f.write('data/posts.json', '{invalid')
  await f.write('data/music.json', [{ title: 'Missing', src: '/music/missing.mp3' }])
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /JSON 格式错误/)
  assert.match(errors, /资源缺失.*missing.mp3/)
})

test('reports duplicate slug and project ID', async t => {
  const f = await fixture(t)
  await f.write('data/posts.json', [f.post, f.post])
  await f.write('data/projects.json', [{ id: 'same' }, { id: 'same' }])
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /重复 slug: hello/)
  assert.match(errors, /重复 id: same/)
})

test('rejects impossible dates and missing translations', async t => {
  const f = await fixture(t)
  await f.write('data/posts.json', [{ ...f.post, date: '2026-02-30T08:00:00+08:00', en: {} }])
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /无效文章日期/)
  assert.match(errors, /en.title.*缺译/)
  assert.match(errors, /en.summary.*缺译/)
})

test('detects case-sensitive paths even on Windows', async t => {
  const f = await fixture(t)
  await f.write('blog/hello.md', '![image](/images/Avatar.png)')
  assert.match((await f.check()).errors.join('\n'), /资源大小写不匹配/)
})

test('checks missing Markdown, HTML media and fixed template assets', async t => {
  const f = await fixture(t)
  await f.write('data/posts.json', [{ ...f.post, md: '/blog/missing.md' }])
  await f.write('blog/hello.md', '<img src="/images/missing.png">')
  await fs.mkdir(path.join(f.root, 'src'))
  await fs.writeFile(path.join(f.root, 'src', 'App.vue'), '<video src="/videos/missing.mp4"></video><div :src="dynamic"></div>')
  const errors = (await f.check()).errors.join('\n')
  for (const name of ['missing.md', 'missing.png', 'missing.mp4']) assert.ok(errors.includes(name))
  assert.ok(!errors.includes('dynamic'))
})

test('chapter IDs are scoped to their work; duplicates within a work fail', async t => {
  const f = await fixture(t)
  const novel = id => ({ id, title: id, description: '介绍', en: { title: id, description: 'About' }, cover: '/images/avatar.png', chapters: [{ id: '1', title: '第一章', en: { title: 'Chapter 1' } }] })
  for (const id of ['one', 'two']) {
    await f.write(`works/${id}.json`, novel(id))
    await f.write(`chapters/${id}/1.md`, '# Chapter')
  }
  assert.deepEqual((await f.check()).errors, [])
  const data = novel('one')
  data.chapters.push(data.chapters[0])
  await f.write('works/one.json', data)
  assert.match((await f.check()).errors.join('\n'), /重复 id: 1/)
})

test('checks work-index/detail identity and prevents public path escape', async t => {
  const f = await fixture(t)
  await f.write('data/works.json', [{ id: 'one', title: '作品', description: '简介', en: { title: 'Work', description: 'About' }, cover: '/../outside.png' }])
  await f.write('works/one.json', { id: 'wrong', title: '作品', description: '简介', en: { title: 'Work', description: 'About' }, cover: '/images/avatar.png', chapters: [] })
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /ID 不一致/)
  assert.match(errors, /超出 public/)
})

test('handles malformed shapes without crashing', async t => {
  const f = await fixture(t)
  await f.write('data/posts.json', [null, 42, {}])
  await f.write('data/works.json', {})
  assert.ok((await f.check()).errors.length >= 3)
})

test('sort is newest first, stable for ties, and does not mutate the list', async () => {
  const { newestFirst, dateValue, formatDate } = await import('../src/utils/content-data.mjs')
  const items = [{ id: 'old', date: '2026-01-01' }, { id: 'a', date: '2026-11-10' }, { id: 'b', date: '2026-11-10' }]
  assert.deepEqual(newestFirst(items).map(item => item.id), ['a', 'b', 'old'])
  assert.equal(items[0].id, 'old')
  assert.ok(Number.isNaN(dateValue('2026-02-30')))
  assert.ok(Number.isNaN(dateValue('2026-11-10 08:00')))
  assert.ok(Number.isNaN(dateValue('2026-11-10T24:00:00+08:00')))
  assert.equal(dateValue('2026-11-10T08:00:00+08:00'), Date.parse('2026-11-10T00:00:00Z'))
  assert.match(formatDate('2026-11-10', 'en'), /Nov 10, 2026/)
})

test('localization falls back per field for old content and partial translations', async () => {
  const { localized } = await import('../src/utils/content-data.mjs')
  assert.equal(localized({ title: '中文' }, 'en').title, '中文')
  assert.deepEqual(localized({ title: '中文', description: '简介', en: { title: 'English', description: '' } }, 'en').description, '简介')
  assert.equal(localized({ zh: { title: '中文' }, en: { title: 'English' } }, 'zh').title, '中文')
})

test('copy waits for success and propagates rejection or missing API', async () => {
  const { copyText } = await import('../src/utils/clipboard.mjs')
  let complete
  let copied = false
  const pending = copyText('contact', { writeText: () => new Promise(resolve => { complete = resolve }) }).then(() => { copied = true })
  await Promise.resolve()
  assert.equal(copied, false)
  complete()
  await pending
  assert.equal(copied, true)
  await assert.rejects(copyText('contact', { writeText: async () => { throw new Error('denied') } }), /denied/)
  await assert.rejects(copyText('contact', null), /unavailable/)
})

test('home references are checked against actual content and update routes', async t => {
  const f = await fixture(t)
  await f.write('data/home.json', {
    featured: [{ kind: 'post', refId: 'missing', reason: '推荐', en: { reason: 'Recommended' } }],
    updates: [{ id: 'one', date: '2026-11-10', title: '近况', description: '说明', to: '/missing', en: { title: 'Update', description: 'Details' } }]
  })
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /推荐入口不存在/)
  assert.match(errors, /近况入口不存在/)
})

test('home updates accept only existing project deep links', async t => {
  const f = await fixture(t)
  const zh = { title: '项目', description: '说明', tags: ['Qt'], highlights: ['示例'] }
  const en = { title: 'Project', description: 'Details', tags: ['Qt'], highlights: ['Demo'] }
  await f.write('data/projects.json', [{ id: 'food-and-table', zh, en, links: [{ kind: 'source', href: 'https://example.com/' }] }])
  const update = { id: 'rename', date: '2026-11-28', title: '更名', description: '说明', en }
  const checkLink = async id => {
    await f.write('data/home.json', { featured: [], updates: [{ ...update, to: `/project?project=${id}` }] })
    return (await f.check()).errors
  }
  assert.deepEqual(await checkLink('food-and-table'), [])
  assert.match((await checkLink('missing')).join('\n'), /近况入口不存在/)
})

test('reading guide must point to a real story chapter and another work', async t => {
  const f = await fixture(t)
  await f.write('works/one.json', {
    id: 'one', title: '作品', description: '简介', en: { title: 'Work', description: 'About' }, cover: '/images/avatar.png',
    chapters: [{ id: '1', title: '第一章', kind: 'reference', en: { title: 'Reference' } }],
    readingGuide: { genre: '题材', relation: '关系', order: '顺序', en: { genre: 'Genre', relation: 'Related', order: 'Order' }, startChapter: '1', relatedWorkId: 'one', updated: '2026-11-10' }
  })
  await f.write('chapters/one/1.md', '# Reference')
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /正文入口章节不存在/)
  assert.match(errors, /关联作品不存在或指向自身/)
})

test('featured entries reuse canonical titles and preserve existing routes', async () => {
  const { resolveFeatured } = await import('../src/utils/home-data.mjs')
  const post = { slug: 'hello', title: '新标题', en: { title: 'New title' } }
  const entries = resolveFeatured([{ kind: 'post', refId: 'hello' }], { posts: [post] })
  assert.equal(entries[0].record, post)
  assert.equal(entries[0].to, '/blog/hello')
  assert.throws(() => resolveFeatured([{ kind: 'post', refId: 'gone' }], { posts: [] }), /Unknown featured/)
})

test('resource covers are checked and malformed catalogues fail content validation', async t => {
  const f = await fixture(t)
  await f.write('data/resources.json', { collections: [{
    id: 'learning', category: 'study', title: '学习', description: '资料', en: { title: 'Learning', description: 'References' },
    cover: '/images/missing-cover.webp', updated: '2026-11-11', items: []
  }] })
  assert.match((await f.check()).errors.join('\n'), /资源缺失.*missing-cover.webp/)
  await f.write('data/resources.json', { collections: [null] })
  assert.match((await f.check()).errors.join('\n'), /合集必须为对象/)
})


test('Spark content validates optional titles, duplicate IDs, dates and missing bodies', async t => {
  const f = await fixture(t)
  const spark = { id: 'note', date: '2026-11-23T20:00:00+08:00', md: '/sparks/note.md' }
  await f.write('data/sparks.json', [spark])
  await f.write('sparks/note.md', 'A thought.\n\n**More** text.')
  assert.deepEqual((await f.check()).errors, [])
  await f.write('data/sparks.json', [spark, { ...spark, date: '2026-02-30T20:00:00+08:00', title: 42, md: '/sparks/missing.md' }])
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /重复 id: note/)
  assert.match(errors, /无效 Spark 日期/)
  assert.match(errors, /标题必须/)
  assert.match(errors, /资源缺失.*missing.md/)
})

test('Spark content checks empty text, images and embedded HTML', async t => {
  const f = await fixture(t)
  await f.write('sparks/empty.md', '  ')
  await f.write('sparks/media.md', '![image](/images/avatar.png)\n\n<b>HTML</b>')
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /Spark 正文不能为空/)
  assert.match(errors, /Spark 只展示文字/)
})

test('Spark renderer preserves text formatting and rejects embedded media and executable links', async () => {
  const { renderSpark } = await import('../src/utils/sparks-markdown.mjs')
  const html = renderSpark('**Text**\n\n- List\n\n[link](https://example.com/)\n\n![image](https://example.com/a.png)\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))')
  assert.match(html, /<strong>Text<\/strong>/)
  assert.match(html, /<li>List<\/li>/)
  assert.match(html, /target="_blank" rel="noopener noreferrer"/)
  assert.doesNotMatch(html, /<img|<script|javascript:/)
})


test('article search combines bilingual text, category and Shanghai year without mutating source', async () => {
  const { filterPosts, postYear } = await import('../src/utils/blog-data.mjs')
  const posts = [
    { slug: 'old', title: '网络', summary: '笔记', category: 'technical', date: '2025-12-31T17:00:00Z', en: { title: 'Network', summary: 'Notes' } },
    { slug: 'new', title: '上线', summary: '公告', category: 'announcement', date: '2026-11-23T12:00:00+08:00' }
  ]
  assert.equal(postYear(posts[0]), '2026')
  assert.deepEqual(filterPosts(posts, { q: ' NETWORK ', category: 'technical', year: '2026' }).map(p => p.slug), ['old'])
  assert.equal(filterPosts(posts, { q: 'network', category: 'announcement' }).length, 0)
  assert.deepEqual(filterPosts(posts).map(p => p.slug), ['new', 'old'])
  assert.equal(posts[0].slug, 'old')
})

test('topics validate real references, translations, duplicates and categories', async t => {
  const f = await fixture(t)
  const topic = { id: 'notes', title: '笔记', description: '介绍', en: { title: 'Notes', description: 'About' }, items: [{ kind: 'post', refId: 'hello' }] }
  await f.write('data/topics.json', [topic])
  assert.deepEqual((await f.check()).errors, [])
  await f.write('data/topics.json', [{ ...topic, items: [...topic.items, ...topic.items, { kind: 'spark', refId: 'missing' }] }])
  await f.write('data/posts.json', [{ ...f.post, category: 'wrong' }])
  const errors = (await f.check()).errors.join('\n')
  assert.match(errors, /重复专题引用/)
  assert.match(errors, /专题引用不存在/)
  assert.match(errors, /无效文章分类/)
})

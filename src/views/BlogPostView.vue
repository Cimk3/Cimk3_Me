<template>
  <div class="blog-post">
    <router-link :to="{ path: '/blog', query: route.query }" class="back-btn">
      <el-icon :size="16"><ArrowLeft /></el-icon>
      <span>{{ t('msg.back') }}</span>
    </router-link>

    <div v-if="loading" class="blog-post-loading">
      <el-skeleton :rows="6" animated />
    </div>
    <LoadError v-else-if="error" :error="error" @retry="load" />
    <template v-else>
      <h1 class="post-title">{{ current.title }}</h1>
      <div class="post-meta">
        <span>{{ t(`blog.categories.${postCategory(data.post)}`) }}</span>
        <time :datetime="data.post.date">{{ formatDate(data.post.date, locale) }}</time>
      </div>
      <BodyNotice v-if="!translated" />
      <el-skeleton v-if="bodyLoading" :rows="6" animated />
      <LoadError v-else-if="bodyError" :error="bodyError" @retry="loadBody" />
      <article v-else class="md-body" :lang="translated ? 'en' : 'zh-CN'" v-html="html"></article>
      <nav v-if="neighbours.length" class="related" :aria-label="t('blog.archive')">
        <router-link v-for="post in neighbours" :key="post.slug"
          :to="{ path: `/blog/${post.slug}`, query: route.query }">
          <span>{{ localized(post, locale).title }}</span><el-icon aria-hidden="true"><Right /></el-icon>
        </router-link>
      </nav>
    </template>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { marked } from 'marked'
import { fetchJson, fetchText, ContentError } from '@/utils/content'
import { filterPosts, postCategory, blogCategories, queryValue, postYear } from '@/utils/blog-data.mjs'
import { localized, formatDate } from '@/utils/content-data.mjs'
import { useContent, useMountedContent } from '@/composables/useContent'
import { usePageTitle } from '@/composables/usePageTitle'
import LoadError from '@/components/LoadError.vue'
import BodyNotice from '@/components/BodyNotice.vue'
const { t, locale } = useI18n()
const route = useRoute()
const slug = route.params.slug
const { data, loading, error, load } = useMountedContent(async () => {
  const posts = await fetchJson('/data/posts.json')
  const post = posts.find(item => item.slug === slug)
  if (!post) throw new ContentError('notFound')
  return { post, posts }
})
const current = computed(() => localized(data.value?.post, locale.value))
const translated = computed(() => locale.value === 'en' && !!data.value?.post.en?.md)
const { data: markdown, loading: bodyLoading, error: bodyError, load: loadBody } =
  useContent(() => fetchText(current.value.md), '')
watch(() => current.value.md, path => { if (path) loadBody() })
const html = computed(() => {
  const tokens = marked.lexer(markdown.value)
  const first = tokens[0]
  if (first?.type === 'heading' && first.depth === 1 && first.text === current.value.title) tokens.shift()
  return marked.parser(tokens)
})
// Keep adjacent reading within the chosen archive filters.
const neighbours = computed(() => {
  if (!data.value) return []
  const { posts } = data.value
  const { q, category, year } = route.query
  const list = filterPosts(posts, {
    q: queryValue(q),
    category: blogCategories.includes(category) ? category : '',
    year: posts.some(p => year === postYear(p)) ? year : ''
  })
  const index = list.findIndex(post => post.slug === slug)
  return index < 0 ? [] : [list[index - 1], list[index + 1]].filter(Boolean)
})
usePageTitle(() => error.value ? t('error.title') : loading.value ? t('menu.blog') : current.value.title)
</script>

<style scoped>
.blog-post {
  max-width: 760px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 22px;
  min-height: 40px;
  border-radius: 8px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s, background-color 0.2s;
}

.back-btn:hover {
  color: var(--el-color-primary);
  background-color: var(--bg-color);
}

.post-title {
  font-size: clamp(28px, 3.4vw, 44px);
  text-wrap: balance;
  line-height: 1.35;
  letter-spacing: -.035em;
  color: var(--text-color);
}

.post-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin: 14px 0 28px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 14px;
}
.post-meta span { color: var(--link-color); font-weight: 600; }
.md-body { font-size: clamp(16px, 1.5vw, 18px); line-height: 1.95; }
.md-body :deep(h2) { font-size: 1.35em; letter-spacing: -.02em; }
.related { margin-top: 52px; border-top: 1px solid var(--border-color); }
.related a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 52px;
  padding-block: 16px;
  color: var(--text-color);
  text-decoration: none;
  font-weight: 600;
  line-height: 1.5;
  border-bottom: 1px solid var(--border-color);
}
.related a:hover, .related .el-icon { color: var(--link-color); }
.related .el-icon { flex: none; }
</style>

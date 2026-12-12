<template>
  <div class="blog catalog-page">
    <header class="catalog-header">
      <h1>{{ t('menu.blog') }}</h1>
      <button type="button" class="topic-jump" @click="goToTopics">{{ t('blog.topics') }}<el-icon><Bottom /></el-icon></button>
      <label class="search-field">
        <el-icon aria-hidden="true"><Search /></el-icon>
        <input type="search" v-model="search" :aria-label="t('blog.search')" :placeholder="t('blog.searchPlaceholder')" />
      </label>
    </header>
    <div class="columns">
      <section class="archive" ref="archive" :aria-label="t('blog.archive')">
        <div class="section-heading">
          <h2>{{ t('blog.archive') }}</h2>
          <p v-if="!loading && !error" class="catalog-meta" role="status">{{ t('blog.resultCount', { count: filtered.length }) }}</p>
          <button v-if="hasFilters" type="button" class="clear-filters" @click="reset">{{ t('blog.reset') }}</button>
        </div>
        <div class="blog-filters">
          <div class="categories" role="group" :aria-label="t('blog.category')">
            <button v-for="kind in ['', ...blogCategories]" :key="kind" type="button"
              :aria-pressed="category === kind" @click="category = kind">
              {{ kind ? t(`blog.categories.${kind}`) : t('blog.allCategories') }}
            </button>
          </div>
          <CatalogFilter v-model="year" :options="years" :label="t('blog.year')" :all="t('blog.allYears')" calendar />
        </div>
        <el-skeleton v-if="loading" :rows="6" animated />
        <LoadError v-else-if="error" :error="error" @retry="load" />
        <template v-else>
          <el-empty v-if="!filtered.length" :description="t(hasFilters ? 'blog.noResults' : 'msg.empty')" />
          <section v-for="group in groups" :key="group.year" class="year-group" :aria-label="group.year">
            <h3 class="year-heading">{{ group.year }}</h3>
            <router-link v-for="(post, index) in group.posts" v-reveal="index * 50" :key="post.slug"
              :to="{ path: `/blog/${post.slug}`, query: route.query }" class="post-link">
              <div class="post-meta">
                <span>{{ t(`blog.categories.${postCategory(post)}`) }}</span>
                <time :datetime="post.date">{{ formatDate(post.date, locale) }}</time>
              </div>
              <h4>{{ localized(post, locale).title }}</h4>
              <p class="catalog-summary">{{ localized(post, locale).summary }}</p>
            </router-link>
          </section>
          <el-pagination v-if="filtered.length > pageSize" class="blog-pagination" background layout="prev, pager, next"
            :total="filtered.length" :page-size="pageSize" v-model:current-page="page" />
        </template>
      </section>
      <aside class="blog-topics" :aria-label="t('blog.topics')">
        <h2 ref="topicsHeading" tabindex="-1">{{ t('blog.topics') }}</h2>
        <el-skeleton v-if="topicLoading" :rows="2" animated />
        <LoadError v-else-if="topicError" :error="topicError" @retry="loadTopics" />
        <div v-else class="topic-grid">
          <router-link v-for="(topic, index) in topics" v-reveal="index * 80" :key="topic.id" :to="topicLink(topic.id)" class="topic-card">
            <CatalogArt :item="topic.id" />
            <h3>{{ localized(topic, locale).title }}</h3>
            <p>{{ localized(topic, locale).description }}</p>
            <span class="topic-count">{{ t('blog.topicCount', { count: topic.items.length }) }}<el-icon><Right /></el-icon></span>
          </router-link>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import CatalogArt from '@/components/CatalogArt.vue'
import CatalogFilter from '@/components/CatalogFilter.vue'
import { Bottom } from '@element-plus/icons-vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { fetchJson } from '@/utils/content'
import { useMountedContent } from '@/composables/useContent'
import { localized, formatDate } from '@/utils/content-data.mjs'
import { blogCategories, filterPosts, postYear, postCategory, queryValue } from '@/utils/blog-data.mjs'
import LoadError from '@/components/LoadError.vue'
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const { data: posts, loading, error, load } = useMountedContent(() => fetchJson('/data/posts.json'), [])
const { data: topics, loading: topicLoading, error: topicError, load: loadTopics } = useMountedContent(() => fetchJson('/data/topics.json'), [])
function updateQuery(changes) {
  const query = { ...route.query, page: undefined, ...changes }
  router.replace({ query })
}
const search = computed({ get: () => queryValue(route.query.q), set: value => updateQuery({ q: value || undefined }) })
const category = computed({ get: () => blogCategories.includes(route.query.category) ? route.query.category : '', set: value => updateQuery({ category: value || undefined }) })
const years = computed(() => [...new Set(posts.value.map(postYear))].sort().reverse())
const year = computed({ get: () => years.value.includes(route.query.year) ? route.query.year : '', set: value => updateQuery({ year: value || undefined }) })
const filtered = computed(() => filterPosts(posts.value, { q: search.value, category: category.value, year: year.value }))
const pageSize = 5
const page = computed({
  get: () => Math.min(Math.max(1, Math.floor(Number(queryValue(route.query.page))) || 1), Math.max(1, Math.ceil(filtered.value.length / pageSize))),
  set: value => router.push({ query: { ...route.query, page: value > 1 ? String(value) : undefined } })
})
const groups = computed(() => {
  const result = []
  for (const post of filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize)) {
    const value = postYear(post)
    if (result.at(-1)?.year !== value) result.push({ year: value, posts: [] })
    result.at(-1).posts.push(post)
  }
  return result
})
const hasFilters = computed(() => !!(search.value || category.value || year.value))
const reset = () => updateQuery({ q: undefined, category: undefined, year: undefined })
const topicLink = id => ({ path: `/blog/topics/${id}`, query: route.query })

const topicsHeading = ref(null)
function goToTopics() {
  topicsHeading.value.focus({ preventScroll: true })
  topicsHeading.value.scrollIntoView({ block: 'start' })
}
const archive = ref(null)
watch(() => route.query.page, () => {
  if (route.name === 'blog' && archive.value?.getBoundingClientRect().top < 0) {
    archive.value.scrollIntoView({ block: 'start' })
  }
}, { flush: 'post' })
</script>

<style scoped>
.catalog-header, .search-field, .section-heading, .blog-filters, .categories, .post-meta, .topic-count {
  display: flex;
  align-items: center;
}
.catalog-header { justify-content: space-between; gap: 16px; }
h2 { font-size: 24px; letter-spacing: -.035em; line-height: 1.35; }
button, select { cursor: pointer; background: transparent; border: none; color: inherit; font: inherit; }
a { text-decoration: none; color: inherit; overflow-wrap: anywhere; }
.search-field {
  width: min(32%, 350px);
  height: 46px;
  padding: 0 16px;
  gap: 10px;
  border-radius: 24px;
  color: var(--text-secondary);
  background: var(--bg-color);
  border: 1px solid var(--border-color);
}
.search-field:focus-within { border-color: var(--link-color); box-shadow: 0 0 0 3px var(--accent-wash); }
.search-field input {
  background: transparent;
  border: none;
  outline: none;
  font: inherit;
  color: var(--text-color);
  font-size: 15px;
  min-width: 0;
  width: 100%;
}
.topic-jump { display: none; }
.columns { display: grid; grid-template-columns: minmax(0, 1fr) 30%; gap: clamp(40px, 5vw, 76px); }
.section-heading { gap: 14px; flex-wrap: wrap; }
.clear-filters { color: var(--link-color); margin-left: auto; font-size: 14px; }
.clear-filters:hover { text-decoration: underline; }
.blog-filters { justify-content: space-between; gap: 10px; flex-wrap: wrap; margin: 20px 0 12px; }
.categories { flex-wrap: wrap; gap: 5px; }
.categories button {
  padding: 0 16px;
  min-height: 38px;
  font-size: 14px;
  color: var(--text-secondary);
  border-radius: 24px;
  transition: color .25s, background .25s;
}
.categories button:hover { color: var(--link-color); background: var(--accent-wash); }
.categories button[aria-pressed=true] { color: var(--content-bg); background: var(--text-color); }
.year-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 16px 0 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
}
.year-heading::after { content: ''; height: 1px; flex: 1; background: var(--border-color); }
.post-link { display: block; padding-block: 24px; }
.post-link + .post-link { border-top: 1px solid var(--border-color); }
.post-meta { gap: 6px 14px; flex-wrap: wrap; font-size: 13px; color: var(--text-secondary); }
.post-meta span { color: var(--link-color); font-weight: 600; }
.post-link h4 { margin: 8px 0; font-size: clamp(19px, 1.65vw, 23px); letter-spacing: -.025em; line-height: 1.45; transition: color .25s; }
.post-link:hover h4, .post-link:focus-visible h4 { color: var(--link-color); }
.blog-pagination { justify-content: center; margin-top: 24px; }
.topic-grid { margin-top: 20px; display: grid; gap: 18px; }
.topic-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 180px;
  padding: 26px;
  border-radius: 18px;
  background: linear-gradient(125deg, var(--bg-color),var(--accent-wash));
  border: 1px solid transparent;
  transition: border-color .3s;
}
.topic-card .catalog-art { position: absolute; width: 35%; max-width: 132px; top: 16px; right: 12px; }
.topic-card:hover, .topic-card:focus-visible { border-color: var(--link-color); }
.topic-card:hover .catalog-art { transform: translateY(-5px) rotate(5deg); }
.topic-card h3 { font-size: 21px; letter-spacing: -.03em; max-width: 62%; }
.topic-card p { width: 62%; font-size: 14px; line-height: 1.7; margin: 10px 0 18px; color: var(--text-secondary); }
.topic-count { gap: 8px; color: var(--link-color); margin-top: auto; font-size: 14px; font-weight: 600; }
.topic-count .el-icon { transition: transform .3s var(--ease); }
.topic-card:hover .topic-count .el-icon { transform: translateX(5px); }
@media (max-width: 1080px) {
  .columns { gap: 32px; }
  .topic-card { padding: 20px; }
  .categories button { padding-inline: 12px; }
}
@media (max-width: 920px) {
  .columns { grid-template-columns: minmax(0, 1fr); gap: 52px; }
  .topic-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .search-field { width: 44%; }
  .topic-jump { display: flex; align-items: center; gap: 6px; color: var(--link-color); font-size: 14px; min-height: 40px; margin-right: auto; }
}
@media (max-width: 640px) {
  .catalog-header { flex-wrap: wrap; gap: 22px 12px; margin-bottom: 28px; }
  .topic-jump { margin-right: 0; }
  .search-field { width: 100%; }
  .search-field input { font-size: 16px; }
  .topic-grid { grid-template-columns: minmax(0, 1fr); }
  .topic-card { min-height: 158px; }
  .topic-card .catalog-art { top: 50%; translate: 0 -50%; }
  h2 { font-size: 21px; }
  .archive { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  .archive > * { grid-column: 1 / -1; }
  .archive .section-heading { grid-area: 1 / 1; gap: 6px 10px; padding-right: 10px; }
  .blog-filters { display: contents; }
  .blog-filters .by-year { grid-area: 1 / 2; }
  .blog-filters .categories { grid-column: 1 / -1; margin-top: 10px; }
  .clear-filters { margin-left: 0; }
  .categories { gap: 2px; }
  .categories button { font-size: 13px; padding-inline: 9px; }
  .post-link { padding-block: 20px; }
  .post-meta { gap: 6px 10px; font-size: 12px; }
  .post-link h4 { font-size: 18px; }
  .post-link .catalog-summary { font-size: 14px; }
}
</style>

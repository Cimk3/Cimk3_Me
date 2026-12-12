<template>
  <div class="chapter">
    <div v-if="loading" class="chapter-loading">
      <el-skeleton :rows="6" animated />
    </div>
    <LoadError v-else-if="error" :error="error" @retry="load" />
    <div v-else class="chapter-sheet">
      <header class="chapter-header">
        <router-link :to="`/works/${novelId}`" class="back-btn">
          <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
          {{ t('chapter.directory') }}
        </router-link>
        <p class="chapter-book">{{ bookTitle }}</p>
        <h1>{{ current.title }}</h1>
        <BodyNotice v-if="bodyLang !== 'en'" />
      </header>
      <el-skeleton v-if="bodyLoading" :rows="6" animated />
      <LoadError v-else-if="bodyError" :error="bodyError" @retry="loadBody" />
      <article v-else class="md-body chapter-content" :lang="bodyLang" v-html="html"></article>

      <nav class="chapter-nav" :aria-label="t('chapter.navigation')">
        <template v-for="item in chapterLinks" :key="item.direction">
          <router-link v-if="item.chapter" :to="`/works/${novelId}/${item.chapter.id}`" class="nav-btn">
            <span class="nav-label">{{ t(`chapter.${item.direction}`) }}</span>
            <span>{{ chapterFor(item.chapter).title }}</span>
          </router-link>
          <div v-else class="nav-btn nav-end">
            <span class="nav-label">{{ t(`chapter.${item.direction}`) }}</span>
            <span>{{ t(item.endMessage) }}</span>
          </div>
        </template>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { marked } from 'marked'
import { fetchJson, ContentError } from '@/utils/content'
import { localized } from '@/utils/content-data.mjs'
import { useLocalizedBody } from '@/composables/useLocalizedBody'
import { useMountedContent } from '@/composables/useContent'
import { usePageTitle } from '@/composables/usePageTitle'
import LoadError from '@/components/LoadError.vue'
import BodyNotice from '@/components/BodyNotice.vue'
const { t, locale } = useI18n()
const route = useRoute()
const { novelId, chapterId } = route.params
const { data, loading, error, load } = useMountedContent(async () => {
  const novel = await fetchJson(`/works/${novelId}.json`)
  const chapters = novel.chapters || []
  const index = chapters.findIndex(chapter => chapter.id === chapterId)
  if (index < 0) throw new ContentError('notFound')
  return { novel, chapters, index }
})
const chapter = computed(() => data.value?.chapters[data.value.index])
const { data: html, bodyLang, loading: bodyLoading, error: bodyError, load: loadBody } =
  useLocalizedBody(() => chapter.value && {
    md: `/chapters/${novelId}/${chapterId}.md`,
    en: chapter.value.en
  }, renderChapter)

function renderChapter(markdown) {
  const { novel } = data.value
  const tokens = marked.lexer(markdown)
  // The header already renders the book and chapter names. Keep all other headings.
  const headingText = token => token?.type === 'heading' ? token.text.replace(/<br\s*\/?>\s*$/i, '').trim() : ''
  let chapterHeading = tokens.findIndex(token => token.type !== 'space')
  if (headingText(tokens[chapterHeading]) === `《${novel.title}》`) {
    chapterHeading = tokens.findIndex((token, position) => position > chapterHeading && token.type !== 'space')
  }
  if (chapterHeading >= 0 && [chapter.value.title, chapter.value.en?.title].includes(headingText(tokens[chapterHeading]))) {
    tokens.splice(0, chapterHeading + 1)
  }
  return marked.parser(tokens)
}
const chapterFor = chapter => localized(chapter, locale.value)
const current = computed(() => chapterFor(chapter.value))
const bookTitle = computed(() => localized(data.value?.novel, locale.value).title)
const chapterLinks = computed(() => [
  { direction: 'previous', chapter: data.value?.chapters[data.value.index - 1], endMessage: 'msg.noPrev' },
  { direction: 'next', chapter: data.value?.chapters[data.value.index + 1], endMessage: 'msg.noNext' }
])
usePageTitle(() => error.value ? t('error.title') : loading.value ? t('menu.works') : `${current.value.title} | ${bookTitle.value}`)
</script>

<style scoped>
.chapter {
  max-width: 800px;
  margin-inline: auto;
}

.chapter-sheet {
  padding: 0;
  background: var(--content-bg);
  font-size: clamp(17px, 1.5vw, 19px);
  color: var(--text-color);
}

.chapter-header {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  margin-bottom: 18px;
  color: var(--link-color);
  text-decoration: none;
  font-size: 14px;
}

.back-btn:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.chapter-book {
  margin-bottom: 6px;
  color: var(--link-color);
  font-size: 14px;
  line-height: 1.6;
}

.chapter-header h1 {
  font-family: "宋体", SimSun, serif;
  font-size: clamp(26px, 4vw, 34px);
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.chapter-content :deep(p) {
  line-height: 2;
  font-family: "宋体", SimSun, serif;
}

.chapter-header h1:lang(en), .chapter-content:lang(en) :deep(p) {
  font-family: Georgia, "Times New Roman", serif;
}

.chapter-content:lang(en) {
  font-size: clamp(17px, 1.4vw, 19px);
  line-height: 1.75;
}

.chapter-content:lang(en) :deep(p) { line-height: inherit; }

.chapter-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.nav-btn {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px;
  background: var(--bg-color);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-color);
  text-decoration: none;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

a.nav-btn:hover {
  border-color: var(--link-color);
  color: var(--link-color);
}

.nav-label { color: var(--link-color); font-size: 13px; }
.nav-end, .nav-end .nav-label { color: var(--text-secondary); }

@media (max-width: 640px) {
  .chapter-nav { grid-template-columns: minmax(0, 1fr); }
}
</style>

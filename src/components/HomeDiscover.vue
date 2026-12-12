<template>
  <div class="home-discover">
    <section aria-labelledby="featured-heading">
      <header v-reveal>
        <h2 id="featured-heading">{{ t('home.featured') }}</h2>
        <p>{{ t('home.featuredIntro') }}</p>
      </header>
      <div class="featured-list">
        <router-link v-for="(entry, index) in featured" :key="entry.kind" v-reveal="index * 80"
          :to="entry.to" class="featured-item">
          <div class="featured-kind">
            <el-icon :size="21"><component :is="icons[entry.kind]" /></el-icon>
            {{ t(`home.${entry.kind}`) }}
            <el-icon class="arrow" :size="20" aria-hidden="true"><TopRight /></el-icon>
          </div>
          <h3>{{ localized(entry.record, locale).title }}</h3>
          <p>{{ localized(entry, locale).reason }}</p>
        </router-link>
      </div>
    </section>
    <section class="recent" aria-labelledby="recent-heading">
      <header v-reveal>
        <h2 id="recent-heading">{{ t('home.recent') }}</h2>
        <p>{{ t('home.recentIntro') }}</p>
        <button v-if="recent.length > previewSize" type="button" class="updates-toggle"
          :aria-expanded="expanded" aria-controls="recent-list" @click="expanded = !expanded">
          {{ t(expanded ? 'home.fewerUpdates' : 'home.allUpdates') }}
          <el-icon aria-hidden="true"><ArrowDown /></el-icon>
        </button>
      </header>
      <ol id="recent-list" class="recent-list">
        <li v-for="(entry, index) in visibleUpdates" :key="entry.id" v-reveal="index * 50">
          <time class="catalog-meta" :datetime="entry.date">{{ formatDate(entry.date, locale) }}</time>
          <div>
            <router-link :to="entry.to"><h3>{{ localized(entry, locale).title }}</h3></router-link>
            <p>{{ localized(entry, locale).description }}</p>
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { localized, formatDate } from '@/utils/content-data.mjs'

const props = defineProps({
  featured: { type: Array, required: true },
  recent: { type: Array, required: true }
})
const { t, locale } = useI18n()
const previewSize = 3
const expanded = ref(false)
const visibleUpdates = computed(() => expanded.value ? props.recent : props.recent.slice(0, previewSize))
const icons = { project: 'FolderOpened', post: 'Notebook', work: 'Reading' }
</script>

<style scoped>
section { margin-top: clamp(56px, 7vw, 100px); }
h2 { font-size: clamp(28px, 3vw, 38px); letter-spacing: -.045em; line-height: 1.2; }
h3 { text-wrap: balance; font-size: 20px; line-height: 1.45; overflow-wrap: anywhere; transition: color .25s; }
p { margin-top: 10px; line-height: 1.75; font-size: 15px; color: var(--catalog-muted); }
a { color: inherit; text-decoration: none; }
a:hover h3, a:focus-visible h3 { color: var(--link-color); }
.featured-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 4%;
  margin-top: 36px;
}
.featured-item {
  display: block;
  position: relative;
  border-top: 1px solid var(--border-color);
  padding-block: 26px 10px;
}
.featured-item::before {
  content: '';
  position: absolute;
  inset: -1px 0 auto;
  height: 2px;
  background: var(--link-color);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform .45s var(--ease);
}
.featured-item:hover::before, .featured-item:focus-visible::before { transform: scaleX(1); }
.featured-kind {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--link-color);
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 24px;
}
.arrow { margin-left: auto; color: var(--text-secondary); transition: transform .35s var(--ease), color .25s; }
.featured-item:hover .arrow { color: var(--link-color); transform: translate(3px,-3px); }
.featured-item h3 { font-size: clamp(21px, 2vw, 26px); letter-spacing: -.025em; }
.recent {
  display: grid;
  grid-template-columns: 28% 1fr;
  gap: 6.66%;
  padding-top: clamp(40px, 5vw, 72px);
  border-top: 1px solid var(--border-color);
}
.updates-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  margin-top: 8px;
  color: var(--link-color);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  background: none;
  border: none;
  cursor: pointer;
}
.updates-toggle .el-icon { transition: transform .25s var(--ease); }
.updates-toggle[aria-expanded="true"] .el-icon { transform: rotate(180deg); }
.recent-list { list-style: none; }
.recent-list li { display: grid; grid-template-columns: 134px minmax(0, 1fr); gap: 12px; }
.recent-list li + li { margin-top: 28px; border-top: 1px solid var(--border-color); padding-top: 28px; }
time { padding-top: 5px; font-variant-numeric: tabular-nums; }
.recent-list p { margin-top: 6px; }
@media (max-width: 760px) {
  .featured-list, .recent { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .featured-list { margin-top: 24px; }
  .featured-item { padding: 20px 0 0; }
  .featured-kind { margin-bottom: 12px; }
  .recent-list li { grid-template-columns: 1fr; gap: 6px; }
  .recent-list li + li { margin-top: 20px; padding-top: 16px; }
  h3 { font-size: 18px; }
}
</style>

<template>
  <div class="projects catalog-page">
    <header class="catalog-header">
      <h1>{{ t('menu.project') }}</h1>
      <CatalogFilter v-if="technologies.length" v-model="technology" :options="technologies"
        :label="t('project.technologies')" :all="t('project.allTechnologies')" />
    </header>
    <el-skeleton v-if="loading" :rows="4" animated />
    <LoadError v-else-if="error" :error="error" @retry="load" />
    <el-empty v-else-if="!projects.length" :description="t('msg.empty')" />
    <template v-else>
      <div class="project-list">
        <article v-for="(project, index) in visibleProjects" v-reveal="index % 2 * 60"
          :key="project.id" :id="`project-${project.id}`" class="project-card"
          :class="{ 'is-featured': project.id === featuredId, selected: project.id === route.query.project }">
          <div class="project-copy">
            <div v-if="project.id === featuredId" class="project-cover">
              <img v-if="!coverFailed" :src="featuredCover.src" :alt="t(featuredCover.alt)"
                width="1280" height="720" fetchpriority="high" @error="coverFailed = true" />
            </div>
            <CatalogArt v-else :item="project.id" />
            <h2>{{ project.title }}</h2>
            <p class="catalog-summary">{{ project.description }}</p>
            <ul class="card-tags" :aria-label="t('project.technologies')">
              <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
            </ul>
            <div class="project-links">
              <a v-for="link in project.links" :key="link.href" :href="link.href" target="_blank" rel="noopener noreferrer"
                class="project-link" :class="{ 'is-primary': link.kind === 'demo' }">
                {{ t(`project.${link.kind}`) }}<el-icon aria-hidden="true"><TopRight /></el-icon>
              </a>
              <button v-if="hasDetails(project)" type="button" class="case-toggle"
                :aria-expanded="expanded.has(project.id)" :aria-controls="`details-${project.id}`"
                :aria-label="project.title + ' · ' + t('project.details')" @click="toggleDetails(project.id)">
                {{ t('project.details') }}<el-icon aria-hidden="true"><ArrowDown /></el-icon>
              </button>
            </div>
          </div>
          <div v-if="hasDetails(project)" :id="`details-${project.id}`" class="project-case"
            :class="{ expanded: expanded.has(project.id) }" :inert="!expanded.has(project.id)">
            <div class="case-inner">
              <div class="project-details">
                <h3 v-if="project.highlights?.length">{{ t('project.highlights') }}</h3>
                <ul v-if="project.highlights?.length">
                  <li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li>
                </ul>
                <p v-if="project.approach">{{ t('project.approach') }} · {{ project.approach }}</p>
                <dl v-if="project.caseStudy">
                  <template v-for="field in ['scenario', 'experience', 'tradeoff']" :key="field">
                    <dt>{{ t(`project.${field}`) }}</dt>
                    <dd>{{ project.caseStudy[field] }}</dd>
                  </template>
                </dl>
              </div>
            </div>
          </div>
        </article>
      </div>
      <div v-if="otherProjects.length > pageSize" class="project-pagination">
        <el-pagination background layout="prev, pager, next" :total="otherProjects.length" :page-size="pageSize" v-model:current-page="currentPage" />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CatalogFilter from '@/components/CatalogFilter.vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { fetchJson } from '@/utils/content'
import { localized } from '@/utils/content-data.mjs'
import { useMountedContent } from '@/composables/useContent'
import CatalogArt from '@/components/CatalogArt.vue'
import { featuredCover } from '@/store/ui'
import LoadError from '@/components/LoadError.vue'

const { t, locale } = useI18n()
const { data: projects, loading, error, load } = useMountedContent(() => fetchJson('/data/projects.json'), [])
const featuredId = 'operation-iron-rain'
const coverFailed = ref(false)
watch(featuredCover, () => { coverFailed.value = false })
const expanded = ref(new Set())
const hasDetails = project => project.highlights?.length || project.approach || project.caseStudy
function toggleDetails(id) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}

const technology = ref('')
const pageSize = 6
const currentPage = ref(1)
const route = useRoute()
const catalog = computed(() => projects.value.map(p => localized(p, locale.value)))
const technologies = computed(() => [...new Set(catalog.value.flatMap(p => p.tags || []))].sort())
const filtered = computed(() => catalog.value.filter(p => !technology.value || p.tags?.includes(technology.value)))
const featuredProject = computed(() => filtered.value.find(p => p.id === featuredId))
const otherProjects = computed(() => filtered.value.filter(p => p.id !== featuredId))
const visibleProjects = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const page = otherProjects.value.slice(start, start + pageSize)
  if (featuredProject.value) page.unshift(featuredProject.value)
  return page
})

watch(technology, () => { currentPage.value = 1 }, { flush: 'sync' })
watch(technologies, tags => {
  if (!tags.includes(technology.value)) technology.value = ''
})
watch([projects, () => route.query.project], async () => {
  const selected = projects.value.find(project => project.id === route.query.project)
  if (!selected) return
  technology.value = ''
  if (selected.id !== featuredId) {
    currentPage.value = Math.floor(otherProjects.value.findIndex(project => project.id === selected.id) / pageSize) + 1
  }
  await nextTick()
  document.getElementById(`project-${selected.id}`)?.scrollIntoView({ block: 'start' })
}, { immediate: true })
</script>

<style scoped>
.catalog-header, .project-links, .project-link, .case-toggle, .card-tags {
  display: flex;
  align-items: center;
}
.catalog-header { justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 30px; }
.project-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.project-pagination { margin-top: 28px; justify-content: center; display: flex; }
.project-card {
  --pad: clamp(24px, 2.3vw, 34px);
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  background: var(--content-bg);
  transition: border-color .3s;
}
.project-card:hover, .project-card.selected { border-color: var(--link-color); }
.project-copy {
  position: relative;
  isolation: isolate;
  padding: var(--pad);
  background: radial-gradient(ellipse 65% 100% at 100% 0%, var(--accent-wash), transparent);
}
.catalog-art {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 27%;
  max-width: 155px;
}
.project-card:hover .catalog-art { transform: translateY(-4px) rotate(4deg); }
.project-copy h2 {
  max-width: 70%;
  font-size: clamp(23px, 2.1vw, 29px);
  line-height: 1.25;
  letter-spacing: -.03em;
  overflow-wrap: anywhere;
}
.catalog-summary {
  margin-top: 12px;
  min-height: 3.4em;
  width: 70%;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}
.card-tags { margin: 16px 0 22px; gap: 6px; list-style: none; flex-wrap: wrap; max-width: 74%; }
.card-tags li {
  color: var(--text-secondary);
  font-size: 13px;
  background: var(--bg-color);
  border-radius: 6px;
  padding: 4px 9px;
  overflow-wrap: anywhere;
}
.project-links { margin-bottom: -9px; gap: 4px 20px; flex-wrap: wrap; }
.project-link, .case-toggle {
  min-height: 42px;
  font-size: 14px;
  font-weight: 600;
  gap: 6px;
  color: var(--text-color);
  text-decoration: none;
  transition: color .25s, background-color .25s;
}
.project-link:hover, .case-toggle:hover, .case-toggle[aria-expanded="true"] { color: var(--link-color); }
.project-link .el-icon, .case-toggle .el-icon { transition: transform .3s var(--ease); }
.project-link:hover .el-icon { transform: translate(2px,-2px); }
.case-toggle {
  font-family: inherit;
  cursor: pointer;
  margin-left: auto;
  border: none;
  background: none;
  color: var(--text-secondary);
}
.case-toggle[aria-expanded="true"] .el-icon { transform: rotate(180deg); }
.is-featured {
  --pad: clamp(30px, 4vw, 56px);
  grid-column: 1 / -1;
  border: 0;
}
.is-featured .project-copy { background: #0a1222; color: #fff; }
.project-cover {
  position: absolute;
  z-index: -1;
  inset: 0 0 0 26%;
  overflow: hidden;
}
.project-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 55%;
  transition: transform .9s var(--ease);
}
.is-featured:hover img { transform: scale(1.035); }
.project-cover::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg,#0a1222 0%,#0a1222ea 12%,#0a122283 36%,#0a122209 72%);
}
.is-featured h2 { font-size: clamp(32px, 3.6vw, 48px); max-width: 60%; }
.is-featured .catalog-summary { max-width: min(430px, 45%); color: #e1e8f4; font-size: 16px; margin-top: 16px; }
.is-featured .card-tags { margin-block: 18px 32px; }
.is-featured .card-tags li { color: #fff; background: #ffffff1c; }
.is-featured .project-links { gap: 10px; margin: 0; }
.is-featured .project-link, .is-featured .case-toggle {
  border-radius: 24px;
  color: white;
  padding: 0 18px;
  min-height: 44px;
  background: #101b2cb3;
  border: 1px solid #ffffff60;
}
.is-featured .case-toggle { margin-left: 0; }
.is-featured .is-primary { background: var(--accent-fill); border-color: transparent; }
.is-featured :is(.project-link,.case-toggle):hover { background: white; color: #0a1222; }
.is-featured :is(.project-link,.case-toggle):focus-visible { outline-color: white; }
.project-case {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows .4s var(--ease), opacity .32s;
  opacity: 0;
}
.project-case.expanded { grid-template-rows: 1fr; opacity: 1; }
.case-inner { min-height: 0; overflow: hidden; }
.project-details {
  margin-inline: var(--pad);
  border-top: 1px solid var(--border-color);
  padding-block: 22px var(--pad);
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.8;
}
.is-featured .project-case { background: var(--bg-color); }
.is-featured .project-details { border: 0; padding-block: 26px; }
.project-details h3, .project-details dt { font-size: inherit; font-weight: 650; color: var(--text-color); margin-bottom: 4px; }
.project-details ul { padding-left: 1.2em; }
.project-details li::marker { color: var(--link-color); }
.project-details dt, .project-details p { margin-top: 16px; }
@media (max-width: 960px) {
  .project-list { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .is-featured .catalog-summary { max-width: 55%; }
  .project-cover::after { background: linear-gradient(90deg, #0a1222, #0a1222cc 25%, #0a12221f); }
}
@media (max-width: 680px) {
  .project-card { --pad: 20px; border-radius: 16px; }
  .catalog-header { margin-bottom: 22px; }
  .project-cover { inset: 0 0 auto; height: auto; aspect-ratio: 16 / 9; }
  .project-cover::after { background: linear-gradient(transparent 42%, #0a1222 100%); }
  .is-featured .project-copy { padding-top: 42%; }
  .is-featured .catalog-summary, .is-featured h2 { width: 100%; max-width: none; }
  .is-featured .catalog-summary { min-height: 0; margin-top: 10px; font-size: 15px; }
  .is-featured .card-tags { margin-block: 14px 18px; }
  .is-featured .project-links, .project-links { gap: 4px 14px; }
  .is-featured .project-link { padding: 0 14px; }
  .is-featured .case-toggle { padding: 0; border: 0; background: transparent; }
  .is-featured .case-toggle:hover { background: transparent; color: var(--accent-on-cover); }
  .card-tags { max-width: 100%; margin-bottom: 14px; }
  .catalog-art { top: 12px; right: 8px; max-width: 108px; }
  .project-link, .case-toggle { font-size: 13px; gap: 4px; }
}
html[data-accent="christmas"] .is-featured .project-copy { background: #103c32; }
html[data-accent="christmas"] .project-cover img { object-position: 90% 35%; }
html[data-accent="christmas"] .project-cover::after {
  background: linear-gradient(90deg, #103c32, #103c32f5 17%, #103c32ad 33%, transparent 59%);
}
@media (max-width: 680px) {
  html[data-accent="christmas"] .project-cover::after {
    background: linear-gradient(transparent 62%, #103c32);
  }
}
</style>

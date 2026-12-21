<template>
  <div class="home catalog-page">
    <section class="hero" :class="{ 'has-bg': showBg }">
      <video v-if="showBg" class="bg-video" src="/videos/bg1.mp4" :autoplay="!reduceMotion" poster="/images/rightbgp.jpg"
        :key="reduceMotion" muted loop playsinline preload="metadata" />
      <el-skeleton v-if="loading" :rows="5" animated />
      <LoadError v-else-if="error" :error="error" @retry="load" />
      <template v-else>
        <div class="profile">
          <p class="slogan">{{ slogan }}</p>
          <h1>{{ intro.greeting }}<span>{{ profile.name }}</span></h1>
          <div class="desc md-body" v-html="intro.body"></div>
          <router-link v-if="intro.invitation" to="/connect" class="invitation">
            <span>{{ intro.invitation }}</span><el-icon aria-hidden="true"><TopRight /></el-icon>
          </router-link>
        </div>
        <div class="illustration" aria-hidden="true">
          <img :src="christmas ? '/images/portrait-christmas.webp' : '/images/portrait-blue.webp'"
            width="1024" height="819" fetchpriority="high" alt="" />
          <svg v-if="christmas" class="winter" viewBox="0 0 600 480" fill="none">
            <path d="M0 0Q300 108 600 0" stroke="var(--pine)" stroke-width="2"/>
            <g v-for="i in 15" :key="i" :transform="`translate(${i*37.5} ${216*i*(16-i)/256})`">
              <path d="M0 0v7" stroke="var(--pine)" stroke-width="3"/>
              <circle cy="11" r="6" :fill="['#ca3046','#ffc557','var(--pine)'][i%3]"/>
              <circle v-if="i%3===1" cy="11" r="13" fill="#ffcb58" opacity=".24"/>
            </g>
            <g v-for="x in [65,122,501,550]" :key="x" :transform="`translate(${x} ${216*x*(600-x)/360000})`">
              <path d="M0 0v58" stroke="#ce9837" :stroke-dasharray="x%2 ? '58' : '28 58'"/>
              <g v-if="x%2">
                <circle cy="73" r="17" fill="#c63346"/>
                <path d="M-16 69l8 8 8-8 8 8 8-8" stroke="#ffecc2" stroke-width="3"/>
                <path d="M-4 56h8" stroke="#dba447" stroke-width="6"/>
              </g>
              <path v-else d="M0 25l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#e8ac40"/>
            </g>
            <g v-for="i in 24" :key="'snow'+i" :transform="`translate(${(i*137)%591} ${100+(i*73)%337})`">
              <path class="flake" :style="{animationDelay: -i*.7+'s'}" d="M0-6v12M-5-3l10 6M-5 3l10-6"
                :stroke="i%3 ? '#9bc8d6' : '#edba60'" stroke-width="2" stroke-linecap="round"/>
            </g>
          </svg>
        </div>
      </template>
    </section>

    <el-skeleton v-if="discoveryLoading" :rows="4" animated />
    <LoadError v-else-if="discoveryError" :error="discoveryError" @retry="loadDiscovery" />
    <section v-else-if="currentProject" v-reveal class="home-recommendation" aria-labelledby="home-recommendation-title">
      <div class="cover">
        <img :src="featuredCover.src" :alt="t(featuredCover.alt)" width="1280" height="720" />
      </div>
      <div class="recommendation-copy">
        <p class="recommendation-label">{{ t('home.current') }}</p>
        <h2 id="home-recommendation-title">{{ currentProject.title }}</h2>
        <p class="catalog-summary">{{ currentProject.description }}</p>
        <router-link to="/project" class="recommendation-link">
          {{ t('home.viewProject') }}<el-icon aria-hidden="true"><Right /></el-icon>
        </router-link>
      </div>
    </section>
    <HomeDiscover v-if="!discoveryLoading && !discoveryError && discovery"
      :featured="discovery.featured" :recent="discovery.recent" />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { fetchJson } from '@/utils/content'
import { useMountedContent } from '@/composables/useContent'
import LoadError from '@/components/LoadError.vue'
import HomeDiscover from '@/components/HomeDiscover.vue'
import { computed, ref, onUnmounted } from 'vue'
import { marked } from 'marked'
import { showBg, featuredCover, christmas } from '@/store/ui'
import { localized, newestFirst } from '@/utils/content-data.mjs'
import { resolveFeatured } from '@/utils/home-data.mjs'
const { t, locale } = useI18n()
const { data: profile, loading, error, load } = useMountedContent(() => fetchJson('/data/profile.json'), {})
const { data: discovery, loading: discoveryLoading, error: discoveryError, load: loadDiscovery } = useMountedContent(async () => {
  const [home, projects, posts, works] = await Promise.all(
    ['home', 'projects', 'posts', 'works'].map(name => fetchJson(`/data/${name}.json`))
  )
  return {
    featured: resolveFeatured(home.featured, { projects, posts, works }),
    recent: newestFirst(home.updates),
    project: projects.find(project => project.id === 'operation-iron-rain')
  }
})
const currentProject = computed(() => discovery.value?.project ? localized(discovery.value.project, locale.value) : null)
const current = computed(() => localized(profile.value, locale.value))
const slogan = computed(() => current.value.slogan || '')
// Keep the profile editable as Markdown. Only lift plain opening/closing headings.
const intro = computed(() => {
  const tokens = marked.lexer(current.value.desc || '')
  const plainHeading = token => token?.type === 'heading' && token.tokens.every(t => t.type === 'text')
  const first = tokens[0]
  const name = profile.value.name
  const greeting = plainHeading(first) && first.text.endsWith(name)
    ? tokens.shift().text.slice(0, -name.length) : ''
  const last = tokens.at(-1)
  const invitation = plainHeading(last) && last.depth === 3 ? tokens.pop().text : ''
  return { greeting, invitation, body: marked.parser(tokens) }
})

const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const reduceMotion = ref(motion.matches)
const updateMotion = () => { reduceMotion.value = motion.matches }
motion.addEventListener('change', updateMotion)
onUnmounted(() => motion.removeEventListener('change', updateMotion))
</script>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 49% 51%;
  align-items: center;
  min-height: clamp(500px, 43vw, 610px);
  padding-block: clamp(40px, 4vw, 64px);
}
.profile { position: relative; z-index: 1; }
.slogan {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
}
h1 {
  margin: 14px 0 18px;
  font-size: clamp(40px, 4.6vw, 64px);
  line-height: 1.16;
  letter-spacing: -.045em;
  overflow-wrap: anywhere;
}
h1 span {
  color: var(--link-color);
  font-size: 1.14em;
  font-weight: 750;
  letter-spacing: -.04em;
}
.desc { text-wrap: pretty; font-size: clamp(16px, 1.3vw, 18px); }
.desc :deep(p:lang(zh)) { word-break: keep-all; overflow-wrap: anywhere; }
.desc :deep(ul) {
  list-style: none;
  padding: 0;
  margin-block: 16px 0;
  color: var(--text-secondary);
  font-size: 16px;
  line-height: 2;
}
.invitation {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  margin-top: 30px;
  padding: 14px 22px;
  background: var(--accent-fill);
  color: #fff;
  text-decoration: none;
  border-radius: 28px;
  font-size: 15px;
  line-height: 1.45;
  font-weight: 600;
  transition: background .25s, transform .3s var(--ease);
}
.invitation:hover { background: var(--button-hover); transform: translateY(-2px); }
.invitation:active { transform: scale(.98); }
.el-icon { flex-shrink: 0; font-size: 18px; transition: transform .35s var(--ease); }
.invitation:hover .el-icon { transform: translate(3px,-3px); }
.illustration { position: relative; width: 106%; justify-self: center; }
.winter { position: absolute; inset: 0; width: 100%; pointer-events: none; }
.illustration:has(.winter) img { position: relative; z-index: 1; }
html[data-accent="christmas"] .hero:not(.has-bg) .slogan { color: var(--pine); }
@media (prefers-reduced-motion: no-preference) {
  .flake { animation: snowfall 7s linear infinite; }
}
@keyframes snowfall {
  0% { transform: translate(-6px,-32px); opacity: 0; }
  35%,65% { opacity: .85; }
  100% { transform: translate(6px,32px); opacity: 0; }
}
.illustration img { display: block; width: 100%; height: auto; }
@media (prefers-reduced-motion: no-preference) {
  .profile > * { animation: enter .72s var(--ease) backwards; }
  .profile h1 { animation-delay: 80ms; }
  .desc { animation-delay: 150ms; }
  .profile .invitation { animation-delay: 220ms; }
  .illustration { animation: ink 1.05s var(--ease) backwards; }
  @supports (animation-timeline: view()) {
    .illustration img {
      animation: drift linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 100%;
    }
  }
}
@keyframes enter { from { opacity: 0; translate: 0 20px; } }
@keyframes ink { from { opacity: 0; transform: translate(12px, 10px) scale(.96); } }
@keyframes drift { to { transform: translateY(8%) scale(.97); opacity: .45; } }

.has-bg { margin-top: 28px; margin-bottom: 32px; padding-inline: 5%; border-radius: 24px; overflow: hidden; }
.bg-video, .has-bg::before { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; object-fit: cover; }
.has-bg::before { content: ''; z-index: -1; background: linear-gradient(100deg, #070e20ed, #10244562); }
.has-bg .profile { --text-color: white; --text-secondary: #f0f4ff; --link-color: var(--accent-on-image); color: white; }
.has-bg h1 { font-size: clamp(32px, 4vw, 56px); }

.home-recommendation {
  display: grid;
  grid-template-columns: 52% 1fr;
  align-items: center;
  background: var(--bg-color);
  border-radius: 22px;
  overflow: hidden;
}
.cover { overflow: hidden; height: 100%; }
html[data-accent="christmas"] .cover img { object-position: 88% 40%; }
.cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .85s var(--ease);
}
.home-recommendation:hover img { transform: scale(1.035); }
.recommendation-copy { padding: clamp(26px, 4vw, 60px); }
.recommendation-label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--link-color);
}
.recommendation-label::before { content: ''; width: 26px; height: 2px; background: currentColor; }
h2 { margin: 14px 0; font-size: clamp(28px, 3vw, 40px); letter-spacing: -.04em; line-height: 1.25; }
.catalog-summary { font-size: 16px; line-height: 1.8; }
.recommendation-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-top: 18px;
  padding: 0 20px;
  color: var(--content-bg);
  background: var(--text-color);
  font-size: 15px;
  font-weight: 600;
  border-radius: 24px;
  text-decoration: none;
}
.recommendation-link:hover .el-icon { transform: translateX(4px); }
@media (max-width: 900px) {
  .desc { max-width: 39ch; }
  .recommendation-copy { padding: 26px; }
}
@media (max-width: 760px) {
  .hero, .home-recommendation { grid-template-columns: minmax(0, 1fr); }
  .hero { min-height: 0; padding-block: 38px 28px; }
  h1 { font-size: clamp(31px, 8.8vw, 54px); }
  .has-bg h1 { font-size: clamp(28px, 8vw, 48px); }
  .has-bg::before { background: linear-gradient(#070e20e6 35%, #10244588); }
  .desc { max-width: none; text-wrap: balance; }
  .invitation span { text-wrap: balance; }
  .desc :deep(ul) { margin-top: 12px; font-size: 15px; }
  .invitation { margin-top: 20px; font-size: 14px; padding: 13px 18px; }
  .illustration { width: min(100%, 440px); margin-top: 24px; }
  .cover img { height: auto; }
  .recommendation-copy { padding: 24px; }
  .catalog-summary { font-size: 15px; }
}
</style>

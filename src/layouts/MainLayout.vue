<template>
    <div class="layout" @keydown.esc="dismiss">
        <header class="masthead" :style="showBg ? headerBgStyle : null">
          <div class="masthead-inner">
            <router-link to="/" class="logo" @click="navigateHome">
                <img class="logo-avatar" src="/images/layout-head-small.webp" alt="" width="44" height="44" />
                Cimk3
            </router-link>
            <button type="button" class="menu-btn tool" ref="menuButton"
                :aria-label="t(menuOpen ? 'tooltip.closeMenu' : 'tooltip.menu')" :aria-expanded="menuOpen"
                aria-controls="site-sidebar" @click="menuOpen = !menuOpen">
                <el-icon :size="22"><Close v-if="menuOpen" /><Expand v-else /></el-icon>
            </button>
            <div v-if="menuOpen" class="sidebar-mask" @click="dismiss"></div>
            <nav id="site-sidebar" :class="{ 'menu-open': menuOpen }">
                <template v-for="item in menus" :key="item.path">
                    <div v-if="item.path === '/inspiration'" class="group" :ref="el => group = el">
                        <button type="button" class="nav-link group-toggle" :class="{ active: ['/inspiration','/sparks'].includes(activeMenu) }"
                            :ref="el => groupButton = el" :aria-expanded="groupOpen" aria-controls="ideas"
                            @click="groupOpen = !groupOpen">
                            {{ item.name }} <el-icon><ArrowDown /></el-icon>
                        </button>
                        <span class="group-label">{{ item.name }}</span>
                        <div id="ideas" :class="{ expanded: groupOpen }">
                            <router-link to="/inspiration" @click="closeMenus">
                                <el-icon><Picture /></el-icon>{{ t('menu.inspirationGallery') }}
                            </router-link>
                            <router-link to="/sparks" @click="closeMenus">
                                <el-icon><Star /></el-icon>{{ t('menu.sparks') }}
                            </router-link>
                        </div>
                    </div>
                    <router-link v-else :to="item.path" class="nav-link" :class="{ active: activeMenu === item.path }" @click="item.path === '/' ? navigateHome() : closeMenus()">
                        <el-icon class="nav-icon"><component :is="item.icon" /></el-icon>{{ item.name }}
                    </router-link>
                </template>
            </nav>
            <div class="tools">
                <button type="button" class="tool music-control" :class="{ playing }" @click="togglePlay"
                    :title="t(playPending ? 'msg.loading' : playing ? 'tooltip.pause' : 'tooltip.play')"
                    :aria-label="t(playPending ? 'msg.loading' : playing ? 'tooltip.pause' : 'tooltip.play')"
                    :aria-pressed="playing" :aria-busy="playPending">
                    <el-icon :size="18"><VideoPause v-if="playing" /><Headset v-else /></el-icon>
                </button>
                <button v-if="!christmas" type="button" class="tool music-next" @click="nextTrack" :title="t('tooltip.next')" :aria-label="t('tooltip.next')">
                    <el-icon :size="18"><DArrowRight /></el-icon>
                </button>
                <button type="button" class="tool bg-toggle" :class="{ active: showBg }" @click="toggleBg" :title="t('tooltip.background')" :aria-label="t('tooltip.background')" :aria-pressed="showBg">
                    <el-icon :size="18"><Picture /></el-icon>
                </button>
                <button type="button" class="tool festive" :aria-pressed="christmas" :title="festiveLabel"
                    :aria-label="festiveLabel" @click="setChristmas(!christmas)">
                    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3 6 11h3l-5 7h16l-5-7h3Z M12 18v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
                        <path fill="#d59b39" d="M12 0l1.1 2.6L16 3l-2.2 1.9.7 2.8L12 6.2 9.5 7.7l.7-2.8L8 3l2.9-.4Z"/>
                    </svg>
                </button>
                <button type="button" class="tool accent-toggle" @click="toggleAccent"
                    :title="accentLabel" :aria-label="accentLabel">
                    <span v-for="color in ['blue', 'pink']" :key="color" class="swatch" :class="color" aria-hidden="true">
                        <el-icon v-if="!christmas && accent === color" :size="12"><Check /></el-icon>
                    </span>
                </button>
                <button type="button" class="tool theme-toggle" @click="toggleTheme" :title="t('tooltip.theme')" :aria-label="t('tooltip.theme')" :aria-pressed="isDark">
                    <el-icon :size="18"><Moon v-if="isDark" /><Sunny v-else /></el-icon>
                </button>
                <button type="button" class="tool lang-toggle" @click="toggleLocale" :title="t('tooltip.lang')" :aria-label="t('tooltip.lang')">
                    {{ locale === 'zh' ? 'EN' : '中' }}
                </button>
            </div>
          </div>
        </header>
        <main ref="contentEl" class="content" :inert="menuOpen" tabindex="-1" :style="showBg ? contentBgStyle : null">
            <router-view v-slot="{ Component }">
                <transition name="fade-slide" mode="out-in">
                    <component :is="Component" :key="$route.path" />
                </transition>
            </router-view>
            <footer class="site-footer">
                <div class="footer-row">
                    <span>© {{ year }} <strong>Cimk3</strong></span>
                    <router-link to="/connect">{{ t('menu.connect') }}</router-link>
                    <button type="button" @click="backToTop">
                        {{ locale === 'zh' ? '回到顶部' : 'Back to top' }}
                        <el-icon><Top /></el-icon>
                    </button>
                </div>
            </footer>
        </main>
        <audio ref="audioEl" :src="currentSrc || undefined" :loop="christmas" preload="none" @playing="playing = true" @pause="playing = false"
            @ended="nextTrack" @error="onAudioError"></audio>
    </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Picture, ArrowDown, Headset, VideoPause, DArrowRight, Expand, Top } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useMusic } from '@/composables/useMusic'
import { showBg, christmas } from '@/store/ui'

const { t, locale } = useI18n()
const route = useRoute()
const audioEl = ref(null)
const contentEl = ref(null)
const year = new Date().getFullYear()
function backToTop() {
    contentEl.value.focus({ preventScroll: true })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    contentEl.value.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
}
christmas.value = readSetting('holiday.christmas') !== 'off'
const { playing, playPending, currentSrc, togglePlay, nextTrack, onAudioError } = useMusic(audioEl, christmas)
function saveSetting(key, value) {
    try { localStorage.setItem(key, value) } catch { ElMessage.warning(t('msg.saveFailed')) }
}

const menus = computed(() => [
    { path: '/', name: t('menu.home'), icon: 'HomeFilled' },
    { path: '/project', name: t('menu.project'), icon: 'FolderOpened' },
    { path: '/blog', name: t('menu.blog'), icon: 'Notebook' },
    { path: '/inspiration', name: t('menu.inspiration'), icon: 'Star' },
    { path: '/works', name: t('menu.works'), icon: 'Reading' },
    { path: '/resources', name: t('menu.resources'), icon: 'Collection' },
    { path: '/connect', name: t('menu.connect'), icon: 'ChatDotRound' }
])

//切换中英文
const toggleLocale = () => {
    locale.value = locale.value === 'zh' ? 'en' : 'zh'
    saveSetting('holiday.locale', locale.value)
}

const activeMenu = computed(() => {
    if (route.path.startsWith('/blog')) return '/blog'
    if (route.path.startsWith('/works')) return '/works'
    if (route.path === '/resources' || route.path.startsWith('/resources/')) return '/resources'
    return route.path
})

// 移动端菜单开关，切换路由后自动收起
const menuOpen = ref(false)
const groupOpen = ref(false)
const menuButton = ref(null)
const groupButton = ref(null)
const group = ref(null)
function closeMenus() {
    menuOpen.value = false
    groupOpen.value = false
}
function navigateHome() {
    closeMenus()
    if (route.path === '/') contentEl.value.scrollTop = 0
}
function dismiss() {
    if (menuOpen.value) menuButton.value.focus()
    else if (groupOpen.value) groupButton.value.focus()
    closeMenus()
}
function closeOutside(event) {
    if (!group.value?.contains(event.target)) groupOpen.value = false
}
const narrow = window.matchMedia('(max-width: 1000px)')
onMounted(() => {
    narrow.addEventListener('change', closeMenus)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
})
onUnmounted(() => {
    finishThemeSwitch()
    narrow.removeEventListener('change', closeMenus)
    document.removeEventListener('pointerdown', closeOutside)
    document.removeEventListener('focusin', closeOutside)
})
watch(() => route.path, () => {
    closeMenus()
    if (contentEl.value) contentEl.value.scrollTop = 0
})

function readSetting(key) {
    try { return localStorage.getItem(key) } catch { return null }
}

const accent = ref(readSetting('accent') === 'pink' ? 'pink' : 'blue')
const festiveLabel = computed(() => locale.value === 'zh'
    ? (christmas.value ? '关闭圣诞限定主题' : '开启圣诞限定主题')
    : (christmas.value ? 'Turn off Christmas theme' : 'Turn on Christmas theme'))
const nextAccent = computed(() => christmas.value ? accent.value : accent.value === 'blue' ? 'pink' : 'blue')
const accentLabel = computed(() => t('tooltip.' + nextAccent.value))
watch([accent, christmas], ([color, festive]) => {
    document.documentElement.dataset.accent = festive ? 'christmas' : color
}, { immediate: true })
function setChristmas(enabled) {
    startPaletteChange()
    christmas.value = enabled
    saveSetting('holiday.christmas', enabled ? 'on' : 'off')
}
function toggleAccent() {
    if (christmas.value) return setChristmas(false)
    accent.value = nextAccent.value
    saveSetting('accent', accent.value)
}

const isDark = ref(readSetting('theme') === 'dark')
const root = document.documentElement
root.classList.toggle('dark', isDark.value)

let themeFrame
function finishThemeSwitch() {
    cancelAnimationFrame(themeFrame)
    root.classList.remove('switching-theme')
}
function startPaletteChange() {
    // Keep the new palette together for one paint, even on rapid clicks.
    cancelAnimationFrame(themeFrame)
    root.classList.add('switching-theme')
    themeFrame = requestAnimationFrame(() => {
        themeFrame = requestAnimationFrame(finishThemeSwitch)
    })
}
function toggleTheme() {
    startPaletteChange()
    isDark.value = !isDark.value
    root.classList.toggle('dark', isDark.value)
    saveSetting('theme', isDark.value ? 'dark' : 'light')
}

const toggleBg = () => { showBg.value = !showBg.value }
const headerBgStyle = {
    backgroundImage: 'linear-gradient(var(--sidebar-overlay), var(--sidebar-overlay)), url("/images/leftbgp.jpg")'
}
const contentBgStyle = {
    backgroundImage:
        'linear-gradient(var(--content-overlay), var(--content-overlay)), url("/images/rightbgp.jpg")',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
}
</script>

<style scoped>
.layout { display: flex; flex-direction: column; height: 100vh; height: 100dvh; --bar: 76px; }
.masthead {
    position: relative;
    z-index: 10;
    background: var(--content-bg) center / cover;
}
.masthead-inner {
    height: var(--bar);
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: var(--frame);
    margin: auto;
}
.logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    letter-spacing: -.05em;
    font: 750 24px/1 "Segoe UI", sans-serif;
}
.logo-avatar { border-radius: 50%; object-fit: cover; transform: scale(1.18); }
a, button { color: inherit; text-decoration: none; font: inherit; }
button { background: transparent; border: 0; cursor: pointer; }
nav, .tools, .tool, .nav-link, #ideas a { display: flex; align-items: center; }
nav { gap: clamp(22px, 2.45vw, 40px); font-size: 15px; }
.nav-link {
    position: relative;
    gap: 6px;
    min-height: 44px;
    font-weight: 500;
    white-space: nowrap;
    transition: color .2s;
}
.nav-link::after {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    background: var(--link-color);
    transform: scaleX(0);
    transition: transform .32s var(--ease);
}
.nav-link.active::after, .nav-link:hover::after { transform: scaleX(1); }
.nav-link.active { font-weight: 650; }
.nav-link:hover, .active, .playing, #ideas .router-link-active { color: var(--link-color); }
.group { position: relative; }
.group-toggle .el-icon { font-size: 12px; transition: transform .3s; }
.group-toggle[aria-expanded="true"] .el-icon { transform: rotate(180deg); }
#ideas {
    display: none;
    position: absolute;
    top: calc(100% + 8px);
    left: -18px;
    background: var(--content-bg);
    border-radius: 14px;
    box-shadow: 0 12px 40px #10204016;
    border: 1px solid var(--border-color);
    padding: 6px;
    min-width: 158px;
}
#ideas.expanded { display: grid; animation: unfold .28s var(--ease); }
@keyframes unfold { from { opacity: 0; transform: translateY(-6px); } }
#ideas a { gap: 12px; padding: 12px; border-radius: 9px; }
.tools { gap: 2px; }
.festive[aria-pressed=true] { color: var(--link-color); background: var(--accent-wash); border-radius: 50%; }
.tool {
    width: 38px;
    height: 38px;
    justify-content: center;
    border-radius: 50%;
    transition: color .2s, background-color .2s, transform .25s;
}
.tool:hover, #ideas a:hover { color: var(--link-color); background: var(--bg-color); }
.tool:active { transform: scale(.92); }
.music-control.playing { background: var(--accent-wash); }
.swatch {
    display: grid;
    place-items: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: white;
    transition: transform .22s var(--ease);
}
.swatch.blue { background: var(--blue); }
.swatch.pink { background: var(--pink); margin-left: -6px; }
.swatch:empty { transform: scale(.72); }
.swatch:not(:empty) { z-index: 1; box-shadow: 0 0 0 1.5px var(--content-bg); }
.lang-toggle { font: 650 14px/1 "Segoe UI", sans-serif; }
.bg-toggle { margin-left: 15px; position: relative; }
.bg-toggle::before { content: ''; position: absolute; left: -9px; height: 16px; border-left: 1px solid var(--border-color); }
.menu-btn, .nav-icon, .group-label { display: none; }
.content {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    scroll-padding: 24px;
    background: var(--content-bg);
    outline: none;
}
.content > :not(.home) { margin-top: clamp(36px, 5vw, 72px); }
.content > * { flex-shrink: 0; width: var(--frame); margin-inline: auto; }
.content > .site-footer { margin-top: auto; padding-top: clamp(48px, 7vw, 88px); }
.footer-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px clamp(16px, 3vw, 36px);
    border-top: 1px solid var(--border-color);
    padding: 24px 0 calc(28px + env(safe-area-inset-bottom));
    color: var(--text-secondary);
    font-size: 14px;
}
.footer-row span { margin-right: auto; }
.footer-row strong { color: var(--text-color); letter-spacing: -.03em; }
.footer-row :is(a, button) {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    gap: 7px;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
}
.footer-row :is(a, button):hover, .footer-row .el-icon { color: var(--link-color); }
.footer-row .el-icon { font-size: 17px; transition: transform .2s var(--ease); }
@media (prefers-reduced-motion: no-preference) {
    .footer-row button:hover .el-icon { transform: translateY(-3px); }
}
.fade-slide-enter-active { transition: opacity .32s, transform .4s var(--ease); }
.fade-slide-leave-active { transition: opacity .14s; }
.fade-slide-enter-from { opacity: 0; transform: translateY(10px); }
.fade-slide-leave-to { opacity: 0; }
@media (max-width: 1210px) {
    nav { gap: 18px; font-size: 14px; }
}
@media (max-width: 1000px) {
    .layout { --bar: 64px; }
    .logo { font-size: 21px; gap: 7px; }
    .logo-avatar { width: 36px; height: 36px; }
    .menu-btn { display: flex; order: 1; margin-left: 10px; }
    .tools { margin-left: auto; }
    .sidebar-mask { position: fixed; inset: calc(var(--bar) + 1px) 0 0; background: #07112855; }
    nav {
        position: fixed;
        inset: calc(var(--bar) + 1px) 0 0 auto;
        width: min(86vw, 340px);
        padding: 16px 20px 36px;
        display: block;
        overflow-y: auto;
        background: var(--content-bg);
        visibility: hidden;
        transform: translateX(100%);
        transition: transform .32s var(--ease), visibility .32s;
        font-size: 16px;
    }
    nav.menu-open { visibility: visible; transform: none; }
    .nav-link, #ideas a { gap: 16px; padding: 14px 16px; border-radius: 10px; min-height: 50px; }
    .nav-link::after, .group-toggle { display: none; }
    .nav-icon { display: inline-flex; }
    .group-label { display: block; margin: 16px 16px 6px; font-size: 13px; color: var(--text-secondary); }
    #ideas { display: grid; position: static; border: none; padding: 0; box-shadow: none; }
    .nav-link.active, #ideas .router-link-active { background: var(--accent-wash); }
}
@media (max-width: 470px) {
    .tools { gap: 0; }
    .menu-btn { margin-left: 0; }
    .tool { width: 36px; height: 42px; }
    .bg-toggle { margin-left: 0; }
    .bg-toggle::before { display: none; }
}
@media (max-width: 410px) {
    .masthead-inner { width: calc(100% - 24px); }
    .tool { width: 34px; }
}
@media (max-width: 430px) {
    .logo-avatar { display: none; }
}
@media (max-width: 365px) {
    .tool { width: 29px; }
    .logo { font-size: 18px; }
}
</style>

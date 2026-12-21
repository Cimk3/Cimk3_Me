import { computed, ref } from 'vue'

export const christmas = ref(false)
export const featuredCover = computed(() => christmas.value
  ? { src: '/images/christmas.webp', alt: 'project.christmasCover' }
  : { src: '/images/operation-iron-rain.webp', alt: 'project.ironRainCover' })

// 全局背景开关：点击顶部图片图标时切换
// true  -> 首页简介显示 mp4 背景 + 顶栏显示 leftbgp.jpg 背景
// false -> 恢复无背景
export const showBg = ref(false)

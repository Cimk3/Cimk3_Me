import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { fetchText } from '@/utils/content'
import { useContent } from './useContent'

// Fetch only the displayed edition. A missing translation keeps the Chinese text.
export function useLocalizedBody(source, render) {
  const { locale } = useI18n()
  const item = computed(source)
  const translated = computed(() => locale.value === 'en' && !!item.value?.en?.md)
  const path = computed(() => translated.value ? item.value.en.md : item.value?.md)
  const bodyLang = computed(() => translated.value ? 'en' : 'zh-CN')
  const state = useContent(async () => render(await fetchText(path.value)), '')
  watch(path, url => {
    if (url) state.load()
    else state.invalidate()
  }, { immediate: true })
  return { ...state, bodyLang }
}

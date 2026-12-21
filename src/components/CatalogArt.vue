<template>
  <span class="catalog-art" aria-hidden="true" :style="{ backgroundPosition: position }" />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ item: { type: String, required: true } })
// Row order in the 3 × 3 WebP. Unlisted items use the laptop.
const cells = [
  'ink-notes', 'moji-web', 'qt-pet',
  'zhuang-brocade', 'plane-war', 'food-and-table',
  'game-projects', 'personal-site', 'recommend'
]
const position = computed(() => {
  const index = cells.indexOf(props.item)
  return index < 0 ? '50% 100%' : `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`
})
</script>

<style scoped>
.catalog-art {
  display: block;
  aspect-ratio: 1;
  background: url('../assets/catalog-art.webp') no-repeat;
  background-size: 300% 300%;
  pointer-events: none;
  transition: transform .55s var(--ease);
}
html[data-accent="christmas"] .catalog-art {
  background-image: url('../assets/catalog-christmas.webp');
}
</style>

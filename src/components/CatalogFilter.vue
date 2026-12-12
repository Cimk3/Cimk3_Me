<template>
  <el-select class="catalog-filter" :class="{ 'by-year': calendar }" :model-value="modelValue"
    :aria-label="label" :empty-values="[null, undefined]" :show-arrow="false"
    placement="bottom-end" popper-class="catalog-options" :offset="8"
    @update:model-value="$emit('update:modelValue', $event)">
    <template #prefix>
      <el-icon aria-hidden="true"><Calendar v-if="calendar" /><Filter v-else /></el-icon>
    </template>
    <el-option v-for="option in ['', ...options]" :key="option" :value="option" :label="option || all">
      <span>{{ option || all }}</span>
      <el-icon v-if="modelValue === option" aria-hidden="true"><Check /></el-icon>
    </el-option>
  </el-select>
</template>

<script setup>
import { Calendar, Check, Filter } from '@element-plus/icons-vue'

defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true },
  label: { type: String, required: true },
  all: { type: String, required: true },
  calendar: Boolean
})
defineEmits(['update:modelValue'])
</script>

<style>
/* The popup is teleported outside the page. Scope its styles to this filter. */
.el-select.catalog-filter {
  width: 200px;
  max-width: 100%;
  --el-text-color-regular: var(--text-color);
}
.el-select.catalog-filter.by-year { width: 134px; }
.catalog-filter .el-select__wrapper {
  min-height: 42px;
  padding-inline: 15px;
  background: var(--content-bg);
  border-radius: 22px;
  box-shadow: inset 0 0 0 1px var(--border-color);
  transition: background .2s, box-shadow .2s;
}
.catalog-filter .el-select__prefix, .catalog-filter .el-select__caret { color: var(--text-secondary); }
.catalog-filter .el-select__wrapper.is-hovering { box-shadow: inset 0 0 0 1px var(--text-secondary); }
.catalog-filter .el-select__wrapper.is-focused {
  box-shadow: inset 0 0 0 1px var(--link-color), 0 0 0 3px var(--accent-wash);
}
.catalog-filter .el-select__placeholder,
.catalog-filter .el-select__placeholder.is-transparent { color: var(--text-color); }
.catalog-filter .el-select__input:focus-visible { outline: none; }
.el-popper.catalog-options {
  border-radius: 15px;
  border: 1px solid var(--border-color);
  background: var(--content-bg);
  color: var(--text-color);
  box-shadow: 0 12px 36px #0718341c, 0 2px 6px #0718340a;
  overflow: hidden;
}
.catalog-options .el-select-dropdown__wrap { max-height: min(430px, 55dvh); }
.catalog-options .el-select-dropdown__list { padding: 6px; }
.catalog-options .el-select-dropdown__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  height: 38px;
  padding-inline: 12px;
  border-radius: 9px;
  color: var(--text-color);
  transition: background-color .15s;
}
.catalog-options .el-select-dropdown__item.is-hovering { background: var(--bg-color); }
.catalog-options .el-select-dropdown__item.is-selected { color: var(--link-color); background: var(--accent-wash); }
.catalog-options .el-select-dropdown__item.is-selected.is-hovering { background: var(--accent-wash); }
@media (max-width: 640px) {
  .el-select.catalog-filter { width: 185px; }
  .el-select.catalog-filter.by-year { width: 120px; }
  .catalog-filter .el-select__wrapper { padding-inline: 12px; min-height: 40px; font-size: 13px; }
}
</style>

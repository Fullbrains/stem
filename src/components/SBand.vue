<script setup lang="ts">
/**
 * A band: a ground a little darker than the page, a line above and below,
 * from edge to edge. It runs across the page's gutter (`--s-gutter`, which
 * the app declares once) and puts its content back on it, so what is inside
 * lines up with what is around. Without a gutter it stays in its box.
 *
 * For what stands apart on a page without being a card: a list (SList
 * `band` draws the same), a figure, a chart with its controls.
 */
withDefaults(defineProps<{
  as?: string
}>(), {
  as: 'div',
})
</script>

<template>
  <component :is="as" class="s-band">
    <slot/>
  </component>
</template>

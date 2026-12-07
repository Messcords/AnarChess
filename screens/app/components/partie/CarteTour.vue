<script setup lang="ts">
import type { Color } from '~/utils/pieces'

const props = defineProps<{
  turn: Color
}>()

const title = computed(() => {
  if (props.turn === 'white') {
    return 'Au tour des Blancs'
  }
  return 'Au tour des Noirs'
})
</script>

<template>
  <div class="card" role="status">
    <span class="title" data-testid="turn">{{ title }}</span>
    <span class="hint">Choisissez une pièce, puis la case où elle va.</span>
  </div>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px 20px;
  border-radius: var(--rayon-carte);
  background: var(--encre-2);
  box-shadow: inset 0 0 0 1px var(--trait);
}

.title {
  font: 700 34px/1.15 var(--font-ui);
}

.hint {
  font-size: 16px;
  color: var(--papier-2);
}
</style>

<script setup lang="ts">
import type { Color } from '~/utils/pieces'

const props = defineProps<{
  color: Color
  // True when this player has to move.
  active: boolean
}>()

const isWhite = computed(() => props.color === 'white')
const sideName = computed(() => (isWhite.value ? 'Blancs' : 'Noirs'))
const kingImage = computed(() => (isWhite.value ? '/pieces/wk.svg' : '/pieces/bk.svg'))
</script>

<template>
  <div class="player" :class="{ active }" :data-player="color">
    <span class="avatar" :class="isWhite ? 'avatar-white' : 'avatar-black'">
      <img :src="kingImage" alt="">
    </span>

    <div class="info">
      <strong class="name">Joueur <span class="side">· {{ sideName }}</span></strong>
      <span v-if="!active" class="status">Attend son tour</span>
    </div>

    <span v-if="active" class="badge">
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
        <path d="M7 4l12 8-12 8z" fill="var(--encre)" />
      </svg>
      Au trait
    </span>
  </div>
</template>

<style scoped>
.player {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--rayon-carte);
  background: var(--encre-2);
  box-shadow: inset 0 0 0 1px var(--trait);
}

.active {
  box-shadow: inset 0 0 0 2px var(--grelot);
}

.avatar {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar img {
  width: 36px;
  height: 36px;
}

.avatar-white {
  background: var(--craie);
}

.avatar-black {
  background: var(--pourpre);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.name {
  font-size: 16px;
}

.side {
  font-weight: 400;
  color: var(--papier-2);
}

.status {
  font-size: 13px;
  color: var(--papier-2);
}

.badge {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--rayon-pilule);
  background: var(--grelot);
  color: var(--encre);
  font-weight: 700;
  font-size: 14px;
}
</style>

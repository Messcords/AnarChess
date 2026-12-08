<script setup lang="ts">
// The jester who referees the game. For now he only greets the players:
// his reactions and the events will come with the game logic.
defineProps<{
  // The line in his speech bubble; no bubble when it is null.
  line: string | null
}>()
</script>

<template>
  <aside class="bouffon" aria-label="Le Bouffon, arbitre de la partie">
    <div v-if="line" class="bubble" role="status" aria-live="polite">
      <span class="tail" aria-hidden="true" />
      <span class="sr-only">Le Bouffon : </span>
      <p class="line">{{ line }}</p>
    </div>

    <span class="medal">
      <span class="medal-inside">
        <img src="/bouffon/bouffon-malicieux.svg" alt="">
      </span>
    </span>

    <div class="plate">
      <strong class="name">Le Bouffon</strong>
      <span class="role">ARBITRE</span>
    </div>
  </aside>
</template>

<style scoped>
.bouffon {
  flex: 1 1 200px;
  max-width: 210px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.bubble {
  position: relative;
  align-self: stretch;
  box-sizing: border-box;
  padding: 14px 14px 16px;
  border-radius: var(--rayon-bulle);
  background: var(--papier);
  color: var(--encre);
  box-shadow: 0 0 0 2px var(--encre);
}

/* The tail of the bubble, pointing down to the jester. */
.tail {
  position: absolute;
  left: 50%;
  bottom: -9px;
  margin-left: -8px;
  width: 16px;
  height: 16px;
  background: var(--papier);
  border-right: 2px solid var(--encre);
  border-bottom: 2px solid var(--encre);
  transform: rotate(45deg);
}

.line {
  margin: 0;
  font: italic 700 17px/1.35 var(--font-ui);
}

.medal {
  flex: none;
  width: 150px;
  height: 150px;
  box-sizing: border-box;
  padding: 6px;
  border-radius: 50%;
  background: var(--arlequin) 0 0 / 16px 16px;
  box-shadow: 0 0 0 2px var(--encre);
}

.medal-inside {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  background: var(--craie);
  box-shadow: 0 0 0 2px var(--encre);
}

.medal-inside img {
  display: block;
  width: 100%;
  height: 100%;
}

.plate {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.name {
  font: 800 26px/1 var(--font-titre);
}

.role {
  font: 600 11px var(--font-mono);
  letter-spacing: 0.14em;
  color: var(--papier-2);
}
</style>

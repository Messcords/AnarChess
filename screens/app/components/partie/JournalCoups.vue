<script setup lang="ts">
import type { Move } from '~/utils/rules'

const props = defineProps<{
  history: Move[]
}>()

// Moves 0 and 1 are turn 1 (white then black), moves 2 and 3 are turn 2…
const entries = computed(() =>
  props.history.map((move, index) => {
    const turnNumber = Math.floor(index / 2) + 1
    const isWhiteMove = index % 2 === 0
    return {
      key: index,
      turnNumber,
      side: isWhiteMove ? 'Blancs' : 'Noirs',
      text: `${move.from} → ${move.to}`,
    }
  }),
)
</script>

<template>
  <section class="journal" aria-labelledby="journal-title">
    <h2 id="journal-title" class="title">Journal des coups</h2>

    <p v-if="entries.length === 0" class="empty">Aucun coup joué pour l'instant.</p>

    <div v-else class="scroll">
      <ol class="list">
        <li v-for="entry in entries" :key="entry.key" class="entry" data-testid="journal-move">
          <span class="turn">Tour {{ entry.turnNumber }}</span>
          <strong class="side">{{ entry.side }}</strong>
          <span class="move">{{ entry.text }}</span>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.journal {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.title {
  margin: 0;
  font: 700 22px var(--font-ui);
}

.empty {
  margin: 0;
  font-size: 14px;
  color: var(--papier-2);
}

/* A long game scrolls inside the journal instead of stretching the page.
   column-reverse starts the scroll at the bottom: the last move stays in view. */
.scroll {
  max-height: min(420px, 55vh);
  overflow-y: auto;
  display: flex;
  flex-direction: column-reverse;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
}

.entry {
  display: grid;
  grid-template-columns: 56px 64px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
  padding: 12px 4px;
  border-bottom: 1px solid var(--trait);
}

.turn {
  font: 600 13px var(--font-mono);
  color: var(--papier-2);
}

.side {
  font-size: 15px;
}

.move {
  font: 600 14px var(--font-mono);
  color: var(--texte-doux);
}
</style>

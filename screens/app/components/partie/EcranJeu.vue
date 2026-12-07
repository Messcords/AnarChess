<script setup lang="ts">
import type { Square } from '~/utils/chess'
import type { BoardMatrix, Color } from '~/utils/pieces'
import type { Move, PromotionPiece } from '~/utils/rules'

// The whole game screen. It only draws: the page keeps the game state.
const props = defineProps<{
  board: BoardMatrix
  history: Move[]
  turn: Color
}>()

const emit = defineEmits<{
  move: [from: Square, to: Square, promotion?: PromotionPiece]
  reset: []
}>()

// A turn is one white move and one black move.
const moveNumber = computed(() => Math.floor(props.history.length / 2) + 1)

// The jester greets the players until the first move.
const bouffonLine = computed(() => {
  if (props.history.length === 0) {
    return '« Que la pagaille commence ! »'
  }
  return null
})

function onMove(from: Square, to: Square, promotion?: PromotionPiece) {
  emit('move', from, to, promotion)
}
</script>

<template>
  <div class="screen">
    <PartieEnTete :move-number="moveNumber" @reset="emit('reset')" />
    <div class="harlequin" aria-hidden="true" />

    <main class="main">
      <div class="play-area">
        <PartieBouffon :line="bouffonLine" />

        <section class="board-column" aria-label="Plateau">
          <PartieBarreJoueur color="black" :active="turn === 'black'" />
          <DisplayBoard :board="board" :history="history" :turn="turn" @move="onMove" />
          <PartieBarreJoueur color="white" :active="turn === 'white'" />
        </section>
      </div>

      <aside class="side-panel">
        <!-- The page puts its game controls here (create, join, errors). -->
        <slot />
        <PartieCarteTour :turn="turn" />
        <PartieJournalCoups :history="history" />
      </aside>
    </main>
  </div>
</template>

<style scoped>
.screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.harlequin {
  height: 10px;
  background: var(--arlequin) 0 0 / 20px 20px;
}

/* flex-wrap: when the window gets narrow, the side panel goes under the
   board, then the jester goes above it. */
.main {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 24px 32px 40px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: flex-start;
}

.play-area {
  flex: 0 1 894px;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.board-column {
  flex: 999 1 560px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.side-panel {
  flex: 1 1 340px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}
</style>

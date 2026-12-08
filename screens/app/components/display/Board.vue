<script setup lang="ts">
import { boardSquares, isLightSquare, type Square } from '~/utils/chess'
import { pieceImage, squareLook, type LastMovePart, type SquareState } from '~/utils/caseStyle'
import { cellAt, pieceColor, type BoardMatrix, type Color, type PieceCode } from '~/utils/pieces'
import {
  PROMOTION_PIECES,
  isPromotion,
  legalMoves,
  promotedPiece,
  type Move,
  type PromotionPiece,
} from '~/utils/rules'

const PROMOTION_LABELS: Record<PromotionPiece, string> = {
  Q: 'Dame',
  R: 'Tour',
  B: 'Fou',
  N: 'Cavalier',
}

type Props = {
  // The API contract board: 8×8 matrix of piece codes ('' = empty square).
  board?: BoardMatrix
  // Moves already played, needed to know if castling is still allowed.
  history?: Move[]
  // The side to move: only its pieces can be picked.
  turn?: Color
}

const props = withDefaults(defineProps<Props>(), {
  board: () => [],
  history: () => [],
  turn: 'white',
})

const emit = defineEmits<{
  move: [from: Square, to: Square, promotion?: PromotionPiece]
}>()

const selected = ref<Square | null>(null)

// A pawn move waiting for the player to choose the new piece.
const pendingPromotion = ref<Move | null>(null)

// A new position (move applied, reset…) invalidates any pending selection.
watch(
  () => props.board,
  () => {
    selected.value = null
    pendingPromotion.value = null
  },
)

const promotionChoices = computed(() => {
  const move = pendingPromotion.value
  if (move === null) {
    return []
  }

  const pawn = cellAt(props.board, move.from) as PieceCode
  return PROMOTION_PIECES.map((choice) => {
    const newPiece = promotedPiece(pawn, choice)
    return {
      choice,
      image: pieceImage(newPiece),
      label: PROMOTION_LABELS[choice],
    }
  })
})

const targets = computed(() => {
  if (selected.value === null) {
    return []
  }
  return legalMoves(props.board, selected.value, props.history)
})

const lastMove = computed(() => props.history.at(-1))

function lastMovePart(square: Square): LastMovePart | null {
  const move = lastMove.value
  if (move === undefined) {
    return null
  }
  if (move.from === square) {
    return 'from'
  }
  if (move.to === square) {
    return 'to'
  }
  return null
}

function squareState(square: Square): SquareState {
  const piece = cellAt(props.board, square)
  const isTarget = targets.value.includes(square)
  return {
    square,
    piece,
    selected: selected.value === square,
    move: isTarget && piece === '',
    capture: isTarget && piece !== '',
    lastMove: lastMovePart(square),
  }
}

const cells = computed(() =>
  boardSquares().map((square) => {
    const state = squareState(square)
    return {
      ...state,
      light: isLightSquare(square),
      look: squareLook(state),
      file: square[0],
      rank: square[1],
    }
  }),
)

function canSelect(square: Square, from: Square | null): boolean {
  const piece = cellAt(props.board, square)
  if (piece === '' || square === from) {
    return false
  }
  return pieceColor(piece) === props.turn
}

/**
 * Two-click move. The first click picks a piece. The second click plays
 * the move if the square is a legal target, picks another piece of the
 * side to move, or cancels the selection. A pawn reaching the last rank
 * first opens the promotion choice. The parent applies the move.
 */
function onSquareClick(square: Square) {
  if (pendingPromotion.value !== null) {
    cancelPromotion()
    return
  }

  const from = selected.value
  const isLegalTarget = targets.value.includes(square)

  if (from !== null && isLegalTarget) {
    selected.value = null
    if (isPromotion(props.board, from, square)) {
      pendingPromotion.value = { from, to: square }
      return
    }
    emit('move', from, square)
    return
  }

  if (canSelect(square, from)) {
    selected.value = square
  } else {
    selected.value = null
  }
}

function choosePromotion(choice: PromotionPiece) {
  const move = pendingPromotion.value
  if (move === null) {
    return
  }
  pendingPromotion.value = null
  emit('move', move.from, move.to, choice)
}

function cancelPromotion() {
  pendingPromotion.value = null
}
</script>

<template>
  <div class="frame">
    <div class="grid" role="group" aria-label="Échiquier, vue des Blancs">
      <button
        v-for="cell in cells"
        :key="cell.square"
        type="button"
        class="square"
        :class="[
          cell.light ? 'light' : 'dark',
          {
            selected: cell.selected,
            target: cell.move,
            capture: cell.capture,
            'last-move': cell.lastMove !== null,
          },
        ]"
        :style="cell.look.style"
        :data-square="cell.square"
        :aria-label="cell.look.ariaLabel"
        :aria-pressed="cell.selected"
        @click="onSquareClick(cell.square)"
      >
        <span v-if="cell.lastMove" class="corner" />
        <img
          v-if="cell.piece"
          class="piece"
          :data-piece="cell.piece"
          :src="pieceImage(cell.piece)"
          alt=""
        >
        <span v-if="cell.move" class="dot" />
        <span v-if="cell.capture" class="ring" />
        <span v-if="cell.file === 'a'" class="coord coord-rank" :style="{ color: cell.look.coordColor }">
          {{ cell.rank }}
        </span>
        <span v-if="cell.rank === '1'" class="coord coord-file" :style="{ color: cell.look.coordColor }">
          {{ cell.file }}
        </span>
      </button>

      <div v-if="pendingPromotion" class="promotion" role="dialog" aria-label="Choisir la pièce de promotion">
        <p class="promotion-title">Promotion</p>
        <div class="promotion-choices">
          <button
            v-for="{ choice, image, label } in promotionChoices"
            :key="choice"
            type="button"
            class="promotion-choice"
            :data-promotion="choice"
            :aria-label="label"
            @click="choosePromotion(choice)"
          >
            <img :src="image" alt="">
          </button>
        </div>
        <button type="button" class="promotion-cancel" data-testid="promotion-cancel" @click="cancelPromotion">
          Annuler
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The board sits in a harlequin frame, like in the design. */
.frame {
  padding: 10px;
  background: var(--arlequin) 0 0 / 20px 20px;
  box-shadow:
    0 0 0 2px var(--encre),
    0 0 0 4px var(--trait);
}

.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  /* Sizes below use cqi (1 % of the board width) to shrink on small screens. */
  container-type: inline-size;
}

/* Windows high contrast mode removes the square colors: keep the real ones. */
@media (forced-colors: active) {
  .frame {
    forced-color-adjust: none;
  }
}

.square {
  position: relative;
  aspect-ratio: 1;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 0;
  cursor: pointer;
}

/* Hover: a thin inner line, without changing the square color. */
.square::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.light:hover::after {
  box-shadow: inset 0 0 0 2px rgb(30 26 29 / 60%);
}

.dark:hover::after {
  box-shadow: inset 0 0 0 2px rgb(251 246 236 / 80%);
}

/* Small dark corner on the two squares of the last move. */
.corner {
  position: absolute;
  top: 0;
  right: 0;
  width: 0;
  height: 0;
  border-top: min(16px, 2.5cqi) solid rgb(30 26 29 / 60%);
  border-left: min(16px, 2.5cqi) solid transparent;
}

.piece {
  position: absolute;
  left: 7%;
  top: 7%;
  width: 86%;
  height: 86%;
  user-select: none;
  pointer-events: none;
}

/* Empty square the selected piece can go to. */
.dot {
  position: absolute;
  left: 36%;
  top: 36%;
  width: 28%;
  height: 28%;
  border-radius: 50%;
  background: rgb(30 26 29 / 55%);
  box-shadow: 0 0 0 2px rgb(251 246 236 / 75%);
}

/* Enemy piece the selected piece can take. */
.ring {
  position: absolute;
  left: 5%;
  top: 5%;
  width: 90%;
  height: 90%;
  box-sizing: border-box;
  border-radius: 50%;
  border: 5px solid rgb(30 26 29 / 60%);
  box-shadow:
    0 0 0 2px rgb(251 246 236 / 70%),
    inset 0 0 0 2px rgb(251 246 236 / 70%);
}

.coord {
  position: absolute;
  left: min(5px, 0.8cqi);
  font: 600 clamp(8px, 1.9cqi, 12px) var(--font-mono);
}

.coord-rank {
  top: min(3px, 0.5cqi);
}

.coord-file {
  bottom: min(3px, 0.5cqi);
}

/* Promotion choice: a panel over the board. */
.promotion {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: rgb(30 26 29 / 70%);
}

.promotion-title {
  margin: 0;
  font: 800 28px/1 var(--font-titre);
  color: var(--papier);
}

.promotion-choices {
  display: flex;
  gap: min(0.5rem, 2cqi);
}

.promotion-choice {
  width: min(72px, 18cqi);
  height: min(72px, 18cqi);
  padding: min(6px, 1.5cqi);
  border: 0;
  border-radius: var(--rayon-carte);
  background: var(--craie);
  box-shadow: 0 0 0 2px var(--encre);
  cursor: pointer;
}

.promotion-choice:hover {
  background: var(--sel-claire);
}

.promotion-choice img {
  width: 100%;
  height: 100%;
}

.promotion-cancel {
  height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--rayon-champ);
  background: transparent;
  color: var(--papier);
  font-weight: 700;
  font-size: 15px;
  box-shadow: inset 0 0 0 1px var(--trait-fort);
  cursor: pointer;
}
</style>

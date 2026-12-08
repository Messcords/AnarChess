<script setup lang="ts">
import { ApiError } from '~/utils/apiError'
import {
  createBoard,
  getBoardState,
  joinBoard,
  resetBoard as resetRemoteBoard,
  updateBoardState,
  type BoardState,
  type BoardStateUpdate,
  type PlayerAccess,
} from '~/utils/apiClient'
import type { Square } from '~/utils/chess'
import { initialBoard, type BoardMatrix, type Color } from '~/utils/pieces'
import { playMove, type Move, type PromotionPiece } from '~/utils/rules'

const board = ref<BoardMatrix>(initialBoard())
// Moves played from this screen, needed to know if castling is still allowed.
const history = ref<Move[]>([])
const turn = ref<Color>('white')

const boardState = ref<BoardState | null>(null)
const access = ref<PlayerAccess | null>(null)
const boardId = ref('')
const errorMessage = ref('')
const busy = ref(false)
const refreshing = ref(false)
const apiBase = String(useRuntimeConfig().public.apiBase)
const route = useRoute()
const router = useRouter()
const STORAGE_KEY = 'anarchess.playerAccess'

let refreshTimer: ReturnType<typeof setInterval> | undefined

function applyBoardState(state: BoardState) {
  boardState.value = state
  board.value = state.board
  turn.value = state.gameState.turn
}

function passTurn() {
  if (turn.value === 'white') {
    turn.value = 'black'
  } else {
    turn.value = 'white'
  }
}

function errorText(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : error instanceof Error
      ? error.message
      : 'Une erreur inattendue est survenue.'
}

function isPlayerAccess(value: unknown): value is PlayerAccess {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.boardId === 'string'
    && typeof candidate.playerId === 'string'
    && typeof candidate.token === 'string'
    && (candidate.role === 'white' || candidate.role === 'black')
}

function saveAccess(playerAccess: PlayerAccess) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(playerAccess))
}

async function activateGame(playerAccess: PlayerAccess) {
  access.value = playerAccess
  boardId.value = playerAccess.boardId
  saveAccess(playerAccess)
  applyBoardState(await getBoardState(apiBase, playerAccess.boardId))
  await router.replace({ query: { ...route.query, board: playerAccess.boardId } })
}

async function handleCreate() {
  busy.value = true
  errorMessage.value = ''
  try {
    const playerAccess = await createBoard(apiBase)
    await activateGame(playerAccess)
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    busy.value = false
  }
}

async function handleJoin() {
  if (!boardId.value.trim()) {
    errorMessage.value = 'Saisissez l’identifiant de la partie.'
    return
  }

  busy.value = true
  errorMessage.value = ''
  try {
    const playerAccess = await joinBoard(apiBase, boardId.value.trim())
    await activateGame(playerAccess)
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    busy.value = false
  }
}

async function refreshBoard() {
  if (!access.value || busy.value || refreshing.value) return
  refreshing.value = true
  try {
    applyBoardState(await getBoardState(apiBase, access.value.boardId))
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    refreshing.value = false
  }
}

async function onMove(from: Square, to: Square, promotion?: PromotionPiece) {
  const nextBoard = playMove(board.value, from, to, promotion)
  const move: Move = { from, to }

  if (!access.value || !boardState.value) {
    board.value = nextBoard
    history.value = [...history.value, move]
    passTurn()
    return
  }

  const state = boardState.value.gameState
  const update: BoardStateUpdate = {
    gameState: {
      status: state.status,
      turn: state.turn === 'white' ? 'black' : 'white',
      ruleSet: state.ruleSet,
      outcome: state.outcome,
    },
    board: nextBoard,
  }
  busy.value = true
  errorMessage.value = ''
  try {
    applyBoardState(await updateBoardState(apiBase, access.value, update))
    history.value = [...history.value, move]
  } catch (error) {
    errorMessage.value = errorText(error)
    try {
      applyBoardState(await getBoardState(apiBase, access.value.boardId))
    } catch (refreshError) {
      errorMessage.value = `${errorMessage.value} ${errorText(refreshError)}`
    }
  } finally {
    busy.value = false
  }
}

async function reset() {
  if (access.value) {
    busy.value = true
    errorMessage.value = ''
    try {
      applyBoardState(await resetRemoteBoard(apiBase, access.value))
      history.value = []
    } catch (error) {
      errorMessage.value = errorText(error)
    } finally {
      busy.value = false
    }
    return
  }
  board.value = initialBoard()
  history.value = []
  turn.value = 'white'
}

onMounted(() => {
  refreshTimer = setInterval(() => void refreshBoard(), 2000)
  const queryBoardId = route.query.board
  boardId.value = typeof queryBoardId === 'string' ? queryBoardId : ''
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    const playerAccess: unknown = JSON.parse(saved)
    if (!isPlayerAccess(playerAccess)) {
      throw new Error('La session enregistrée est invalide.')
    }
    if (boardId.value && boardId.value !== playerAccess.boardId) return
    busy.value = true
    void activateGame(playerAccess)
      .catch((error: unknown) => {
        errorMessage.value = errorText(error)
      })
      .finally(() => {
        busy.value = false
      })
  } catch (error) {
    errorMessage.value = errorText(error)
  }
})

onBeforeUnmount(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>

<template>
  <PartieEcranJeu :board="board" :history="history" :turn="turn" @move="onMove" @reset="reset">
    <section class="game-controls" aria-label="Gestion de la partie">
      <button type="button" class="button" :disabled="busy" data-testid="create-game" @click="handleCreate">
        Créer une partie
      </button>
      <form class="join" @submit.prevent="handleJoin">
        <label for="board-id">Identifiant de la partie</label>
        <input id="board-id" v-model="boardId" class="field" autocomplete="off">
        <button type="submit" class="button" :disabled="busy">Rejoindre</button>
      </form>
      <p v-if="access" role="status">
        Partie {{ access.boardId }} — vous jouez
        {{ access.role === 'white' ? 'les blancs' : 'les noirs' }}.
        {{ boardState?.gameState.status === 'waiting' ? 'En attente d’un adversaire.' : '' }}
        <span v-if="boardState">Coup n° {{ boardState.gameState.moveCount + 1 }}.</span>
      </p>
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
    </section>
  </PartieEcranJeu>
</template>

<style scoped>
.game-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 20px;
  border-radius: var(--rayon-carte);
  background: var(--encre-2);
  box-shadow: inset 0 0 0 1px var(--trait);
  font-size: 15px;
}

.game-controls p {
  margin: 0;
}

.join {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.join label {
  width: 100%;
  color: var(--papier-2);
  font-size: 14px;
}

.field {
  flex: 1 1 160px;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--rayon-champ);
  background: var(--encre);
  color: var(--papier);
  font: 400 15px var(--font-mono);
  box-shadow: inset 0 0 0 1px var(--trait-fort);
}

.button {
  height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--rayon-champ);
  background: var(--grelot);
  color: var(--encre);
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
}

.button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.error {
  color: var(--grelot);
  font-weight: 700;
}
</style>

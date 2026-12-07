import { isLightSquare, type Square } from '~/utils/chess'
import type { Cell, PieceCode } from '~/utils/pieces'

// Which end of the last move a square is.
export type LastMovePart = 'from' | 'to'

// Everything the board knows about one square, ready to be drawn.
export type SquareState = {
  square: Square
  piece: Cell
  selected: boolean
  // Empty square the selected piece can go to (drawn as a dot).
  move: boolean
  // Enemy piece the selected piece can take (drawn as a ring).
  capture: boolean
  lastMove: LastMovePart | null
}

const PIECE_NAMES: Record<PieceCode, string> = {
  wK: 'roi blanc',
  wQ: 'dame blanche',
  wR: 'tour blanche',
  wB: 'fou blanc',
  wN: 'cavalier blanc',
  wP: 'pion blanc',
  bK: 'roi noir',
  bQ: 'dame noire',
  bR: 'tour noire',
  bB: 'fou noir',
  bN: 'cavalier noir',
  bP: 'pion noir',
}

/** 'wK' gives '/pieces/wk.svg' (the files are in public/pieces). */
export function pieceImage(code: PieceCode): string {
  const fileName = code.toLowerCase()
  return `/pieces/${fileName}.svg`
}

export function pieceName(code: PieceCode): string {
  return PIECE_NAMES[code]
}

function baseColor(light: boolean, selected: boolean): string {
  if (selected) {
    return light ? 'var(--sel-claire)' : 'var(--sel-foncee)'
  }
  return light ? 'var(--craie)' : 'var(--pourpre)'
}

function lastMoveLayer(part: LastMovePart): string {
  const opacity = part === 'from' ? 0.28 : 0.48
  const yellow = `rgba(242,194,48,${opacity})`
  return `linear-gradient(${yellow}, ${yellow})`
}

function squareLabel(state: SquareState): string {
  const parts: string[] = [state.square]

  if (state.piece === '') {
    parts.push('vide')
  } else {
    parts.push(pieceName(state.piece))
  }
  if (state.selected) {
    parts.push('sélectionnée')
  }
  if (state.move) {
    parts.push('déplacement possible')
  }
  if (state.capture) {
    parts.push('prise possible')
  }
  if (state.lastMove === 'from') {
    parts.push('départ du dernier coup')
  }
  if (state.lastMove === 'to') {
    parts.push('arrivée du dernier coup')
  }
  return parts.join(', ')
}

/**
 * The look of a square, from the design brief: the background is a stack
 * of layers (the last move tint on top of the square color), the inner
 * ring shows the selection, and the coordinates take the color of the
 * other kind of square so they stay readable.
 */
export function squareLook(state: SquareState) {
  const light = isLightSquare(state.square)

  const layers: string[] = []
  if (state.lastMove !== null) {
    layers.push(lastMoveLayer(state.lastMove))
  }
  layers.push(baseColor(light, state.selected))

  let boxShadow = 'none'
  if (state.selected) {
    boxShadow = 'inset 0 0 0 3px var(--encre)'
  }

  let coordColor = light ? 'var(--pourpre)' : 'var(--craie)'
  if (state.selected) {
    coordColor = 'var(--encre)'
  }

  return {
    style: {
      background: layers.join(', '),
      boxShadow,
    },
    coordColor,
    ariaLabel: squareLabel(state),
  }
}

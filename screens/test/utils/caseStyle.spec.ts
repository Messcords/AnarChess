import { describe, it, expect } from 'vitest'
import { pieceImage, pieceName, squareLook, type SquareState } from '~/utils/caseStyle'

function stateOf(overrides: Partial<SquareState>): SquareState {
  return {
    square: 'e4',
    piece: '',
    selected: false,
    move: false,
    capture: false,
    lastMove: null,
    ...overrides,
  }
}

describe('pieceImage', () => {
  it('gives the SVG file of a piece', () => {
    expect(pieceImage('wK')).toBe('/pieces/wk.svg')
    expect(pieceImage('bN')).toBe('/pieces/bn.svg')
  })
})

describe('pieceName', () => {
  it('gives the French name of a piece', () => {
    expect(pieceName('wQ')).toBe('dame blanche')
    expect(pieceName('bP')).toBe('pion noir')
  })
})

describe('squareLook', () => {
  it('uses the chalk color on a light square and purple on a dark one', () => {
    expect(squareLook(stateOf({ square: 'h1' })).style.background).toBe('var(--craie)')
    expect(squareLook(stateOf({ square: 'a1' })).style.background).toBe('var(--pourpre)')
  })

  it('turns a selected square yellow with a dark inner ring', () => {
    const look = squareLook(stateOf({ square: 'h1', selected: true }))
    expect(look.style.background).toBe('var(--sel-claire)')
    expect(look.style.boxShadow).toBe('inset 0 0 0 3px var(--encre)')
    expect(look.coordColor).toBe('var(--encre)')
  })

  it('has no inner ring when the square is not selected', () => {
    expect(squareLook(stateOf({})).style.boxShadow).toBe('none')
  })

  it('adds a yellow layer on the squares of the last move', () => {
    const from = squareLook(stateOf({ square: 'a1', lastMove: 'from' }))
    const to = squareLook(stateOf({ square: 'a1', lastMove: 'to' }))
    expect(from.style.background).toBe(
      'linear-gradient(rgba(242,194,48,0.28), rgba(242,194,48,0.28)), var(--pourpre)',
    )
    expect(to.style.background).toBe(
      'linear-gradient(rgba(242,194,48,0.48), rgba(242,194,48,0.48)), var(--pourpre)',
    )
  })

  it('writes coordinates in the color of the other square', () => {
    expect(squareLook(stateOf({ square: 'h1' })).coordColor).toBe('var(--pourpre)')
    expect(squareLook(stateOf({ square: 'a1' })).coordColor).toBe('var(--craie)')
  })

  it('describes the square for screen readers', () => {
    expect(squareLook(stateOf({ square: 'e4' })).ariaLabel).toBe('e4, vide')

    const selected = squareLook(stateOf({ square: 'g1', piece: 'wN', selected: true }))
    expect(selected.ariaLabel).toBe('g1, cavalier blanc, sélectionnée')

    const target = squareLook(stateOf({ square: 'f3', move: true }))
    expect(target.ariaLabel).toBe('f3, vide, déplacement possible')

    const capture = squareLook(stateOf({ square: 'd5', piece: 'bP', capture: true, lastMove: 'to' }))
    expect(capture.ariaLabel).toBe('d5, pion noir, prise possible, arrivée du dernier coup')
  })
})

import type { components } from '../types/api.gen'
import { parseApiError } from './apiError'
import type { BoardMatrix } from './pieces'

/**
 * Every type below is derived from docs/openapi.yaml (generated into
 * app/types/api.gen.ts by `pnpm contract:types`). Reading or sending a field
 * that the contract does not declare is a type error caught by `make typecheck`.
 */
type Schemas = components['schemas']

/**
 * Narrows the contract type of an existing field. `K extends keyof T` fails if
 * the contract drops or renames the field; `V extends T[K]` fails if the
 * narrowed type no longer fits the contract.
 */
type Narrow<T, K extends keyof T, V extends T[K]> = Omit<T, K> & { [P in K]: V }

/** Contract `Board` is `string[][]`; the front narrows cells to known piece codes. */
export type Board = BoardMatrix

export type PlayerRole = Schemas['PlayerRole']
export type BoardStatus = Schemas['BoardStatus']
export type GameState = Schemas['GameState']

export type PlayerAccess = Omit<Schemas['PlayerAccess'], 'board'>
export type CreatedPlayerAccess = Narrow<Schemas['PlayerAccess'], 'board', Board>
export type BoardState = Narrow<Schemas['BoardState'], 'board', Board>
export type BoardStateUpdate = Narrow<Schemas['BoardStateUpdate'], 'board', Board>

async function request<T>(apiBase: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase.replace(/\/$/, '')}${path}`, init)
  if (!response.ok) throw await parseApiError(response)
  return (await response.json()) as T
}

export function createBoard(apiBase: string): Promise<CreatedPlayerAccess> {
  return request(apiBase, '/boards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
}

export function joinBoard(apiBase: string, boardId: string): Promise<PlayerAccess> {
  return request(apiBase, `/boards/${encodeURIComponent(boardId)}/join`, { method: 'POST' })
}

export function getBoardState(apiBase: string, boardId: string): Promise<BoardState> {
  return request(apiBase, `/boards/${encodeURIComponent(boardId)}`)
}

export function updateBoardState(
  apiBase: string,
  access: PlayerAccess,
  update: BoardStateUpdate,
): Promise<BoardState> {
  return request(apiBase, `/boards/${encodeURIComponent(access.boardId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Player-Token': access.token,
    },
    body: JSON.stringify(update),
  })
}

export function resetBoard(apiBase: string, access: PlayerAccess): Promise<BoardState> {
  return request(apiBase, `/boards/${encodeURIComponent(access.boardId)}/reset`, {
    method: 'POST',
    headers: { 'X-Player-Token': access.token },
  })
}

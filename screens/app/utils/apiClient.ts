import createClient from 'openapi-fetch'
import type { components, paths } from '../types/api.gen'
import { parseApiError } from './apiError'
import type { BoardMatrix } from './pieces'

type Schemas = components['schemas']
type Narrow<T, K extends keyof T, V extends T[K]> = Omit<T, K> & { [P in K]: V }

export type Board = BoardMatrix
export type PlayerRole = Schemas['PlayerRole']
export type BoardStatus = Schemas['BoardStatus']
export type GameState = Schemas['GameState']

export type PlayerAccess = Omit<Schemas['PlayerAccess'], 'board'>
export type CreatedPlayerAccess = Narrow<Schemas['PlayerAccess'], 'board', Board>
export type BoardState = Narrow<Schemas['BoardState'], 'board', Board>
export type BoardStateUpdate = Narrow<Schemas['BoardStateUpdate'], 'board', Board>

function client(apiBase: string) {
  return createClient<paths>({ baseUrl: apiBase.replace(/\/$/, '') })
}

export async function createBoard(apiBase: string): Promise<CreatedPlayerAccess> {
  const { data, error, response } = await client(apiBase).POST('/boards', { body: {} })
  if (!response.ok || !data) throw await parseApiError(response, error)
  return data as CreatedPlayerAccess
}

export async function joinBoard(apiBase: string, boardId: string): Promise<PlayerAccess> {
  const { data, error, response } = await client(apiBase).POST('/boards/{id}/join', {
    params: { path: { id: boardId } },
  })
  if (!response.ok || !data) throw await parseApiError(response, error)
  return data
}

export async function getBoardState(apiBase: string, boardId: string): Promise<BoardState> {
  const { data, error, response } = await client(apiBase).GET('/boards/{id}', {
    params: { path: { id: boardId } },
  })
  if (!response.ok || !data) throw await parseApiError(response, error)
  return data as BoardState
}

export async function updateBoardState(
  apiBase: string,
  access: PlayerAccess,
  update: BoardStateUpdate,
): Promise<BoardState> {
  const { data, error, response } = await client(apiBase).PATCH('/boards/{id}', {
    params: {
      path: { id: access.boardId },
      header: { 'X-Player-Token': access.token },
    },
    body: update,
  })
  if (!response.ok || !data) throw await parseApiError(response, error)
  return data as BoardState
}

export async function resetBoard(apiBase: string, access: PlayerAccess): Promise<BoardState> {
  const { data, error, response } = await client(apiBase).POST('/boards/{id}/reset', {
    params: {
      path: { id: access.boardId },
      header: { 'X-Player-Token': access.token },
    },
  })
  if (!response.ok || !data) throw await parseApiError(response, error)
  return data as BoardState
}
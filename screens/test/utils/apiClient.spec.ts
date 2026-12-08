import { afterEach, describe, expect, it, vi } from 'vitest'

import { createBoard, joinBoard, resetBoard, updateBoardState } from '../../app/utils/apiClient'

describe('API client', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('creates a board through the configured API base', async () => {
    const responseBody = {
      boardId: 'brd_01',
      board: [],
      playerId: 'plr_01',
      role: 'white',
      token: 'tok_white_01',
    }
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(responseBody), { status: 201 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(createBoard('http://localhost:8000/')).resolves.toEqual(responseBody)

    const req = fetchMock.mock.calls[0]?.[0] as Request
    expect(req).toBeInstanceOf(Request)
    expect(req.url).toBe('http://localhost:8000/boards')
    expect(req.method).toBe('POST')
    expect(req.headers.get('Content-Type')).toBe('application/json')
    expect(await req.text()).toBe('{}')
  })

  it('sends the player token with board updates and reset requests', async () => {
    const fetchMock = vi.fn().mockImplementation(
      () => Promise.resolve(new Response(JSON.stringify({ id: 'brd/01' }), { status: 200 })),
    )
    vi.stubGlobal('fetch', fetchMock)
    const access = {
      boardId: 'brd/01',
      playerId: 'plr_01',
      role: 'white' as const,
      token: 'tok_white_01',
    }
    const update = {
      gameState: { status: 'in_progress' as const, turn: 'black' as const },
      board: [],
    }

    await updateBoardState('http://localhost:8000', access, update)
    await resetBoard('http://localhost:8000', access)

    const patchReq = fetchMock.mock.calls[0]?.[0] as Request
    expect(patchReq.url).toBe('http://localhost:8000/boards/brd%2F01')
    expect(patchReq.method).toBe('PATCH')
    expect(patchReq.headers.get('Content-Type')).toBe('application/json')
    expect(patchReq.headers.get('X-Player-Token')).toBe(access.token)
    expect(await patchReq.text()).toBe(JSON.stringify(update))

    const resetReq = fetchMock.mock.calls[1]?.[0] as Request
    expect(resetReq.url).toBe('http://localhost:8000/boards/brd%2F01/reset')
    expect(resetReq.method).toBe('POST')
    expect(resetReq.headers.get('X-Player-Token')).toBe(access.token)
  })

  it('encodes the board id when joining', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ boardId: 'brd/01' }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await joinBoard('http://localhost:8000', 'brd/01')

    const req = fetchMock.mock.calls[0]?.[0] as Request
    expect(req.url).toBe('http://localhost:8000/boards/brd%2F01/join')
    expect(req.method).toBe('POST')
  })
})
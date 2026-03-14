import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import {
  applyCellClick,
  buildAutoBlockedMap,
  countStars,
  createEmptyGrid,
} from './logic'
import { generateRegions } from './region'
import { countSolutions, generateUniqueRegions } from './solver'

afterEach(() => {
  cleanup()
})

describe('grid helpers', () => {
  it('creates an empty grid', () => {
    const grid = createEmptyGrid(3)
    expect(grid).toHaveLength(3)
    expect(grid[0]).toEqual(['empty', 'empty', 'empty'])
  })

  it('counts stars', () => {
    const grid = [
      ['star', 'empty'],
      ['blocked', 'star'],
    ]
    expect(countStars(grid)).toBe(2)
  })
})

describe('region generation', () => {
  it('generates a region id for each cell', () => {
    const regions = generateRegions(4, 1234)
    expect(regions).toHaveLength(4)
    expect(regions[0]).toHaveLength(4)
  })

  it('uses all region ids', () => {
    const size = 5
    const regions = generateRegions(size, 55)
    const ids = new Set(regions.flat())
    expect(ids.size).toBe(size)
  })
})

describe('solver', () => {
  it('counts a unique solution for a known seed', () => {
    const regions = generateRegions(5, 13)
    expect(countSolutions(regions, 2)).toBe(1)
  })

  it('generates a unique region layout', () => {
    const { regions } = generateUniqueRegions(5, { maxAttempts: 50 })
    expect(countSolutions(regions, 2)).toBe(1)
  })
})

describe('game logic', () => {
  const regions = [
    [0, 0, 1],
    [0, 2, 2],
    [3, 3, 3],
  ]

  it('cycles empty -> blocked -> star -> empty', () => {
    const cells = createEmptyGrid(3)

    let result = applyCellClick(cells, regions, 1, 1)
    expect(result.cells[1][1]).toBe('blocked')

    result = applyCellClick(result.cells, regions, 1, 1)
    expect(result.cells[1][1]).toBe('star')

    result = applyCellClick(result.cells, regions, 1, 1)
    expect(result.cells[1][1]).toBe('empty')
  })

  it('blocks conflicting star placement', () => {
    const cells = createEmptyGrid(3)
    const first = applyCellClick(cells, regions, 0, 0)
    const second = applyCellClick(first.cells, regions, 0, 0)

    const attemptBlock = applyCellClick(second.cells, regions, 0, 2)
    const attemptStar = applyCellClick(attemptBlock.cells, regions, 0, 2)
    expect(attemptStar.cells[0][2]).toBe('blocked')
    expect(attemptStar.message).toMatch(/row conflict/i)
  })

  it('marks auto-blocked cells from a star', () => {
    const cells = createEmptyGrid(3)
    const first = applyCellClick(cells, regions, 1, 1)
    const second = applyCellClick(first.cells, regions, 1, 1)

    const autoBlocked = buildAutoBlockedMap(second.cells, regions)
    expect(autoBlocked[1][0]).toBe(true)
    expect(autoBlocked[0][1]).toBe(true)
    expect(autoBlocked[0][0]).toBe(true)
    expect(autoBlocked[1][1]).toBe(false)
  })
})

describe('App interactions', () => {
  it('shows stars placed count and updates on click', async () => {
    const user = userEvent.setup()
    render(<App />)

    const score = screen.getByText(/stars placed/i).parentElement
    expect(score).toHaveTextContent('0 / 7')

    const firstCell = screen.getAllByRole('button', { name: /row 1/i })[0]
    await user.click(firstCell)
    await user.click(firstCell)

    expect(score).toHaveTextContent('1 / 7')
  })

  it('new game resets the star count', async () => {
    const user = userEvent.setup()
    render(<App />)

    const firstCell = screen.getAllByRole('button', { name: /row 1/i })[0]
    await user.click(firstCell)
    await user.click(firstCell)

    const score = screen.getByText(/stars placed/i).parentElement
    expect(score).toHaveTextContent('1 / 7')

    await user.click(screen.getByRole('button', { name: /new game/i }))
    expect(score).toHaveTextContent('0 / 7')
  })
})

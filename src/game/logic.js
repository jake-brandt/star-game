export const createEmptyGrid = (size) =>
  Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'))

const isWithin = (row, col, size) =>
  row >= 0 && row < size && col >= 0 && col < size

export const findConflicts = (cells, regions, row, col) => {
  const size = cells.length
  const regionId = regions[row][col]

  for (let c = 0; c < size; c += 1) {
    if (cells[row][c] === 'star') return 'row'
  }

  for (let r = 0; r < size; r += 1) {
    if (cells[r][col] === 'star') return 'column'
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (regions[r][c] === regionId && cells[r][c] === 'star') {
        return 'region'
      }
    }
  }

  const diagonals = [
    [row - 1, col - 1],
    [row - 1, col + 1],
    [row + 1, col - 1],
    [row + 1, col + 1],
  ]

  for (const [r, c] of diagonals) {
    if (isWithin(r, c, size) && cells[r][c] === 'star') return 'diagonal'
  }

  return null
}

export const buildAutoBlockedMap = (cells, regions) => {
  const size = cells.length
  const autoBlocked = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )

  const markCell = (row, col) => {
    if (!isWithin(row, col, size)) return
    autoBlocked[row][col] = true
  }

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (cells[row][col] !== 'star') continue

      for (let c = 0; c < size; c += 1) markCell(row, c)
      for (let r = 0; r < size; r += 1) markCell(r, col)

      const regionId = regions[row][col]
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (regions[r][c] === regionId) markCell(r, c)
        }
      }

      markCell(row - 1, col - 1)
      markCell(row - 1, col + 1)
      markCell(row + 1, col - 1)
      markCell(row + 1, col + 1)
    }
  }

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (cells[row][col] === 'star') autoBlocked[row][col] = false
    }
  }

  return autoBlocked
}

export const countStars = (cells) =>
  cells.reduce(
    (total, row) => total + row.filter((cell) => cell === 'star').length,
    0
  )

export const applyCellClick = (cells, regions, row, col) => {
  const nextCells = cells.map((rowCells) => [...rowCells])
  const current = nextCells[row][col]

  if (current === 'empty') {
    nextCells[row][col] = 'blocked'
    return { cells: nextCells, message: '' }
  }

  if (current === 'blocked') {
    const conflict = findConflicts(nextCells, regions, row, col)
    if (conflict) {
      return {
        cells,
        message: `Cannot place a star here: ${conflict} conflict.`,
      }
    }
    nextCells[row][col] = 'star'
    return { cells: nextCells, message: '' }
  }

  nextCells[row][col] = 'empty'
  return { cells: nextCells, message: '' }
}

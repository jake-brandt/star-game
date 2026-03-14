import { createSeed, generateRegions } from './region'

export const countSolutions = (regions, maxSolutions = 2) => {
  const size = regions.length
  const usedCols = Array(size).fill(false)
  const usedRegions = Array(size).fill(false)
  const starsByRow = Array(size).fill(null)
  let solutions = 0

  const placeRow = (row) => {
    if (solutions >= maxSolutions) return
    if (row === size) {
      solutions += 1
      return
    }

    for (let col = 0; col < size; col += 1) {
      if (usedCols[col]) continue
      const regionId = regions[row][col]
      if (usedRegions[regionId]) continue
      if (row > 0 && Math.abs(starsByRow[row - 1] - col) === 1) continue

      usedCols[col] = true
      usedRegions[regionId] = true
      starsByRow[row] = col
      placeRow(row + 1)
      starsByRow[row] = null
      usedRegions[regionId] = false
      usedCols[col] = false
      if (solutions >= maxSolutions) return
    }
  }

  placeRow(0)
  return solutions
}

export const generateUniqueRegions = (size, options = {}) => {
  const maxAttempts = options.maxAttempts ?? 500
  const baseSeed = createSeed()
  let offset = 0

  while (true) {
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const seed = (baseSeed + offset + attempt) >>> 0
      const regions = generateRegions(size, seed)
      const solutions = countSolutions(regions, 2)
      if (solutions === 1) {
        return { regions, seed, attempts: attempt + 1 }
      }
    }
    offset += maxAttempts
  }
}

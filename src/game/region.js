const mulberry32 = (seed) => {
  let t = seed
  return () => {
    t += 0x6d2b79f5
    let r = t
    r = Math.imul(r ^ (r >>> 15), r | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const randomInt = (rng, max) => Math.floor(rng() * max)

export const generateRegions = (size, seed) => {
  const rng = mulberry32(seed)
  const seeds = new Set()
  const seedPoints = []

  while (seedPoints.length < size) {
    const row = randomInt(rng, size)
    const col = randomInt(rng, size)
    const key = `${row}-${col}`
    if (seeds.has(key)) continue
    seeds.add(key)
    seedPoints.push({ row, col })
  }

  const regions = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0)
  )

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      let bestIndex = 0
      let bestDistance = Number.POSITIVE_INFINITY

      for (let index = 0; index < seedPoints.length; index += 1) {
        const seedPoint = seedPoints[index]
        const distance =
          Math.abs(seedPoint.row - row) + Math.abs(seedPoint.col - col)
        if (distance < bestDistance) {
          bestDistance = distance
          bestIndex = index
        }
      }

      regions[row][col] = bestIndex
    }
  }

  return regions
}

export const createSeed = () => {
  const now = Date.now()
  return (now % 2 ** 32) >>> 0
}

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  applyCellClick,
  buildAutoBlockedMap,
  countStars,
  createEmptyGrid,
} from './game/logic'
import { runConfetti } from './game/confetti'
import { createMusicEngine } from './game/music'
import { generateUniqueRegions } from './game/solver'
import './App.css'

const SIZE_OPTIONS = [5, 6, 7, 8, 9]

const REGION_PALETTE = [
  '#f7c56b',
  '#f08c7a',
  '#8ed1c8',
  '#88a7f2',
  '#cba6f7',
  '#f2a6d7',
  '#8dcf7d',
  '#f2e394',
  '#9fb0ff',
]

function App() {
  const [size, setSize] = useState(7)
  const [regions, setRegions] = useState(
    () => generateUniqueRegions(7).regions
  )
  const [cells, setCells] = useState(() => createEmptyGrid(7))
  const [message, setMessage] = useState('')
  const [musicOn, setMusicOn] = useState(false)
  const musicRef = useRef(null)
  const confettiRef = useRef(null)
  const confettiStopRef = useRef(null)
  const hasCelebratedRef = useRef(false)

  const autoBlocked = useMemo(
    () => buildAutoBlockedMap(cells, regions),
    [cells, regions]
  )

  const stars = countStars(cells)

  const startNewGame = (nextSize = size) => {
    const nextPuzzle = generateUniqueRegions(nextSize)
    setRegions(nextPuzzle.regions)
    setCells(createEmptyGrid(nextSize))
    setMessage('')
    hasCelebratedRef.current = false
  }

  const handleSizeChange = (event) => {
    const nextSize = Number(event.target.value)
    setSize(nextSize)
    startNewGame(nextSize)
  }

  const handleCellClick = (row, col) => {
    const result = applyCellClick(cells, regions, row, col)
    setCells(result.cells)
    setMessage(result.message)
  }

  const toggleMusic = async () => {
    if (!musicRef.current) {
      musicRef.current = createMusicEngine()
    }
    if (musicRef.current.isPlaying) {
      musicRef.current.stop()
      setMusicOn(false)
      return
    }
    await musicRef.current.start()
    setMusicOn(true)
  }

  useEffect(() => {
    return () => {
      if (musicRef.current?.isPlaying) {
        musicRef.current.stop()
      }
    }
  }, [])

  useEffect(() => {
    if (stars !== size || hasCelebratedRef.current) return
    hasCelebratedRef.current = true
    confettiStopRef.current?.()
    confettiStopRef.current = runConfetti(confettiRef.current, 2000)
    const timeout = window.setTimeout(() => {
      confettiStopRef.current?.()
    }, 2100)
    return () => clearTimeout(timeout)
  }, [size, stars])

  return (
    <div className="app-shell">
      <canvas ref={confettiRef} className="confetti" aria-hidden="true" />
      <div className="app">
        <header className="hero">
        <div>
          <p className="eyebrow">Star Puzzle</p>
          <h1>Plot one star per row, column, and region.</h1>
          <p className="lede">
            Click once to mark a cell as not a candidate. Click again to place a
            star. Stars block their row, column, region, and diagonal neighbors.
          </p>
        </div>
        <div className="hero-card">
          <div>
            <p className="label">Grid size</p>
            <select value={size} onChange={handleSizeChange}>
              {SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} x {option}
                </option>
              ))}
            </select>
          </div>
          <button className="primary" onClick={() => startNewGame()}>
            New game
          </button>
          <button className="secondary" onClick={toggleMusic}>
            {musicOn ? 'Pause music' : 'Play music'}
          </button>
          <div className="score">
            <span>Stars placed</span>
            <strong>
              {stars} / {size}
            </strong>
          </div>
        </div>
        </header>

        <main className="board">
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
        >
          {cells.map((rowCells, rowIndex) =>
            rowCells.map((cell, colIndex) => {
              const blocked = cell === 'blocked' || autoBlocked[rowIndex][colIndex]
              const isAutoBlocked = autoBlocked[rowIndex][colIndex] && cell !== 'blocked'
              const regionId = regions[rowIndex][colIndex]
              const regionColor = REGION_PALETTE[regionId % REGION_PALETTE.length]
              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  className={`cell ${blocked ? 'blocked' : ''} ${cell}`}
                  data-auto={isAutoBlocked ? 'true' : 'false'}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  style={{ '--region-color': regionColor }}
                  aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}`}
                >
                  {cell === 'star' ? '*' : blocked ? 'x' : ''}
                </button>
              )
            })
          )}
        </div>
        <aside className="legend">
          <div>
            <h2>How to play</h2>
            <ul>
              <li>Place exactly one star in every row.</li>
              <li>Place exactly one star in every column.</li>
              <li>Place exactly one star in every region.</li>
              <li>No stars may touch diagonally.</li>
            </ul>
          </div>
          <div className="callout">
            <h3>Note</h3>
            <p>
              Grid regions are generated fresh for each game. Use the not-candidate
              marks to reason about placements.
            </p>
          </div>
          {message ? <p className="message">{message}</p> : null}
          {stars === size ? (
            <p className="message success">All stars placed!</p>
          ) : null}
        </aside>
        </main>
      </div>
    </div>
  )
}

export default App

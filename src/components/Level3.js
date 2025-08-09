import * as React from "react"
import { useEffect, useRef, useState } from "react"
import OskarJonisimg from "../images/oj.png"
import AdamJohanimg from "../images/adamjohan.png"

const TARGET_SCORE = 10 // beers needed to win
const SPAWN_INTERVAL_MS = 800 // how often a beer spawns
const JOHAN_INTERVAL_MS = 5000 // how often Johan drops a dud
const PLAYER_WIDTH = 80
const PLAYER_HEIGHT = 40

const Level3 = ({ onClickNextLevel }) => {
  const containerRef = useRef(null)
  const rafRef = useRef(null)
  const spawnTimerRef = useRef(null)
  const johanTimerRef = useRef(null)

  // mutable game state kept in refs for fast updates
  const beersRef = useRef([]) // {id, x, y, speed}
  const playerRef = useRef({ x: 0, width: PLAYER_WIDTH, height: PLAYER_HEIGHT })
  const keysRef = useRef({ left: false, right: false })

  const [score, setScore] = useState(0)
  const [lostPoints, setLostPoints] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [win, setWin] = useState(false)
  const idCounter = useRef(1)
  const [containerSize, setContainerSize] = useState({ w: 600, h: 380 })

  // Helper: clamp
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

  // spawn a beer at random x
  const spawnBeer = () => {
    const w = containerSize.w
    const x = Math.random() * (w - 36) + 10
    const speed = 1.2 + Math.random() * 1.6
    const id = idCounter.current++
    beersRef.current.push({ id, x, y: -40, speed, kind: "beer" })
  }

  // Johan drops a dud (bad item)
  const spawnDud = () => {
    const w = containerSize.w
    const x = Math.random() * (w - 36) + 10
    const speed = 1.6 + Math.random() * 1.2
    const id = idCounter.current++
    beersRef.current.push({ id, x, y: -40, speed, kind: "dud" })
  }

  useEffect(() => {
    const measure = () => {
      const rect = containerRef.current.getBoundingClientRect()
      setContainerSize({
        w: Math.round(rect.width),
        h: Math.round(rect.height),
      })
      // initialize player center-bottom
      playerRef.current.x = Math.round(rect.width / 2 - PLAYER_WIDTH / 2)
    }

    measure()
    window.addEventListener("resize", measure)

    // spawn loop
    spawnTimerRef.current = setInterval(spawnBeer, SPAWN_INTERVAL_MS)
    johanTimerRef.current = setInterval(() => {
      // Johan sometimes drops a dud
      if (Math.random() < 0.8) spawnDud()
    }, JOHAN_INTERVAL_MS)

    // Start RAF loop
    let last = performance.now()
    function loop(now) {
      const dt = Math.min(40, now - last) // cap dt
      last = now
      step(dt / 16.666) // normalize speed (~60fps baseline)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener("resize", measure)
      clearInterval(spawnTimerRef.current)
      clearInterval(johanTimerRef.current)
      cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef.current])

  // Game step: update positions, collisions
  const step = (deltaScale = 1) => {
    if (gameOver || win) return

    const cW = containerSize.w
    const cH = containerSize.h

    // keyboard movement
    const speed = 6
    if (keysRef.current.left) playerRef.current.x -= speed * deltaScale
    if (keysRef.current.right) playerRef.current.x += speed * deltaScale
    // clamp player
    playerRef.current.x = clamp(
      playerRef.current.x,
      0,
      Math.max(0, cW - PLAYER_WIDTH)
    )

    // update beers
    const next = []
    let scoredThisFrame = 0
    let lostThisFrame = 0

    for (const b of beersRef.current) {
      b.y += b.speed * 2 * deltaScale
      // collision check with player
      const beerRect = {
        left: b.x,
        right: b.x + 36,
        top: b.y,
        bottom: b.y + 36,
      }
      const playerRect = {
        left: playerRef.current.x,
        right: playerRef.current.x + PLAYER_WIDTH,
        top: cH - PLAYER_HEIGHT - 6,
        bottom: cH - 6,
      }

      const collided =
        beerRect.right > playerRect.left &&
        beerRect.left < playerRect.right &&
        beerRect.bottom > playerRect.top &&
        beerRect.top < playerRect.bottom

      if (collided) {
        if (b.kind === "beer") {
          scoredThisFrame++
        } else {
          lostThisFrame++
        }
        // don't keep this item (collected)
        continue
      }

      // remove if out of bottom
      if (b.y > cH + 40) {
        continue
      }

      next.push(b)
    }

    beersRef.current = next

    if (scoredThisFrame > 0)
      setScore(s => {
        const ns = s + scoredThisFrame
        if (ns >= TARGET_SCORE) {
          // win
          setWin(true)
          setTimeout(() => {
            if (onClickNextLevel) onClickNextLevel()
          }, 2000)
        }
        return ns
      })

    if (lostThisFrame > 0)
      setLostPoints(lp => {
        const nl = lp + lostThisFrame
        // small penalty: if lostPoints gets too high you lose
        if (nl >= 6 && !gameOver) {
          setGameOver(true)
        }
        return nl
      })

    // force rerender by updating an invisible state: use score or lostPoints changes or trigger a tiny tick
    // (we update score/lostPoints above; if nothing changed, still need to rerender to move items visually)
    // We'll use a light trick: set a tiny ref and force a state update
    setTick(t => t + 1)
  }

  // tiny state used to force rerenders on each frame
  const [tick, setTick] = useState(0)

  // Pointer/mouse/touch movement handlers
  useEffect(() => {
    const cont = containerRef.current
    if (!cont) return

    const onPointer = clientX => {
      const rect = cont.getBoundingClientRect()
      const x = clientX - rect.left - PLAYER_WIDTH / 2
      playerRef.current.x = clamp(x, 0, Math.max(0, rect.width - PLAYER_WIDTH))
    }

    const handleMouseMove = e => onPointer(e.clientX)
    const handleTouchMove = e => {
      if (!e.touches || e.touches.length === 0) return
      onPointer(e.touches[0].clientX)
    }

    const handleKeyDown = e => {
      if (e.key === "ArrowLeft" || e.key === "a") keysRef.current.left = true
      if (e.key === "ArrowRight" || e.key === "d") keysRef.current.right = true
    }
    const handleKeyUp = e => {
      if (e.key === "ArrowLeft" || e.key === "a") keysRef.current.left = false
      if (e.key === "ArrowRight" || e.key === "d") keysRef.current.right = false
    }

    cont.addEventListener("mousemove", handleMouseMove)
    cont.addEventListener("touchmove", handleTouchMove, { passive: true })
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)

    // also allow clicking/tapping to teleport the player
    const onClick = e => onPointer(e.clientX)
    cont.addEventListener("click", onClick)

    return () => {
      cont.removeEventListener("mousemove", handleMouseMove)
      cont.removeEventListener("touchmove", handleTouchMove)
      cont.removeEventListener("click", onClick)
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [containerRef.current, containerSize.w])

  // Small helper to reset
  const resetGame = () => {
    beersRef.current = []
    setScore(0)
    setLostPoints(0)
    setGameOver(false)
    setWin(false)
    idCounter.current = 1
  }

  // Simple render UI: container with background (use CSS), absolutely-positioned items
  return (
    <div
      style={{
        padding: 12,
        fontFamily: "system-ui, sans-serif",
        maxWidth: 800,
        margin: "auto",
      }}
    >
      <h2 style={{ marginTop: 0 }}>Padel efterfest</h2>
      <p style={{ marginTop: 4 }}>
        Flytta Adam (dra med fingret / flytta musen / piltangenter) och fånga{" "}
        {TARGET_SCORE} 🍺 innan Oskar & Jonis saboterar efterfesten!
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <div>
          Score: <strong>{score}</strong>
        </div>
        <div>
          Sabotage: <strong>{lostPoints}</strong> / 6
        </div>
        <div style={{ opacity: 0.85 }}>Target: {TARGET_SCORE}</div>
      </div>

      <div
        ref={containerRef}
        className="game-area"
        style={{
          position: "relative",
          height: 380,
          width: "100%",
          maxWidth: 760,
          backgroundImage: "linear-gradient(180deg,#2b7a78,#3bb273)", // fallback color
          borderRadius: 10,
          overflow: "hidden",
          border: "4px solid #2b2b2b",
          touchAction: "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Player (Adam) */}
        <div
          style={{
            position: "absolute",
            left: playerRef.current.x,
            bottom: 6,
            width: PLAYER_WIDTH,
            height: PLAYER_HEIGHT,
            borderRadius: 8,
            backgroundColor: "#ff7a2d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            color: "#fff",
            boxShadow: "0 6px 12px rgba(0,0,0,0.25)",
            transition: "left 0.03s linear",
            zIndex: 5,
          }}
        >
          {/* use emoji as face */}
          <img
            src={AdamJohanimg}
            alt="Adam"
            style={{ width: "100%", height: "auto", objectFit: "contain" }}
          />
        </div>

        {/* Render beers/duds */}
        {beersRef.current.map(b => (
          <div
            key={b.id}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y,
              width: 36,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              zIndex: 4,
              pointerEvents: "none", // so touches pass to container
              // small shadow for visibility
              textShadow: "0 2px 4px rgba(0,0,0,0.4)",
            }}
          >
            {b.kind === "beer" ? "🍺" : "🍋"}
          </div>
        ))}

        {/* Johan standing to the right (decorative) */}
        <div
          style={{
            position: "absolute",
            right: 10,
            top: 18,
            width: 80,
            height: 80,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#fff",
            opacity: 0.95,
            zIndex: 3,
            transform: "translateY(-4px)",
            boxShadow: "0 6px 10px rgba(0,0,0,0.18)",
            fontSize: 34,
          }}
          title="Oskar & Jonis — not very helpful"
        >
          <img
            src={OskarJonisimg}
            style={{ width: "100%", height: "auto", objectFit: "contain" }}
            alt="Oskar & Jonis"
          />
        </div>

        {/* Overlay messages */}
        {gameOver && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.6)",
              color: "#fff",
              zIndex: 20,
              padding: 20,
              textAlign: "center",
            }}
          >
            <div>
              <h3>Spelet slut — Oskar och Jonis saboterade för mycket 😅</h3>
              <p>Tryck "Spela igen" för ett nytt försök.</p>
              <div style={{ marginTop: 12 }}>
                <button
                  onClick={resetGame}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: "#ff7a2d",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Spela igen
                </button>
              </div>
            </div>
          </div>
        )}

        {win && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.55)",
              color: "#fff",
              zIndex: 20,
              textAlign: "center",
              padding: 20,
            }}
          >
            <div>
              <h2>Du fångade {TARGET_SCORE} öl! 🍻</h2>
              <p>Grattis — vidare till nästa nivå!</p>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 10, fontSize: 13, color: "#333" }}>
        Tips: dra med fingret på mobilen eller flytta musen. Oskar & Jonis
        försöker ibland ge Adam frukter (🍋) — undvik dem!
      </div>
    </div>
  )
}

export default Level3

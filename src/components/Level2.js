import * as React from "react"
import { useEffect, useRef } from "react"
import { navigate } from "gatsby"
import padelCourt from "../images/padelcourt.webp"
import johanImg from "../images/johansing.png"

const Level2 = ({ onClickNextLevel }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    // Game settings
    const paddleHeight = 80
    const paddleWidth = 10
    const ballSize = 10

    let adamY = canvas.height / 2 - paddleHeight / 2
    let johanY = canvas.height / 2 - paddleHeight / 2
    let ballX = canvas.width / 2
    let ballY = canvas.height / 2
    let ballSpeedX = 4
    let ballSpeedY = 2

    let scoreAdam = 0
    let scoreJohan = 0

    const johanImage = new Image()
    johanImage.src = johanImg

    const courtImage = new Image()
    courtImage.src = padelCourt

    const draw = () => {
      // Background first
      ctx.drawImage(courtImage, 0, 0, canvas.width, canvas.height)

      // Adam paddle (left)
      ctx.fillStyle = "#ff6600" // ginger-orange
      ctx.fillRect(0, adamY, paddleWidth, paddleHeight)

      // Johan paddle (right)
      ctx.fillStyle = "#0066ff"
      ctx.fillRect(
        canvas.width - paddleWidth,
        johanY,
        paddleWidth,
        paddleHeight
      )

      // Johan image above paddle
      ctx.drawImage(
        johanImage,
        canvas.width - paddleWidth - 50,
        johanY - 50,
        60,
        60
      )

      // Ball
      ctx.fillStyle = "#ffffff"
      ctx.beginPath()
      ctx.arc(ballX, ballY, ballSize, 0, Math.PI * 2)
      ctx.fill()

      // Score
      ctx.fillStyle = "#fff"
      ctx.font = "16px Arial"
      ctx.fillText(`Adam: ${scoreAdam}`, 20, 20)
      ctx.fillText(`Johan: ${scoreJohan}`, canvas.width - 100, 20)
    }

    const update = () => {
      ballX += ballSpeedX
      ballY += ballSpeedY

      // Ball bounce top/bottom
      if (ballY < 0 || ballY > canvas.height) {
        ballSpeedY = -ballSpeedY
      }

      // Ball collision Adam
      if (
        ballX < paddleWidth &&
        ballY > adamY &&
        ballY < adamY + paddleHeight
      ) {
        ballSpeedX = -ballSpeedX
      }

      // Ball collision Johan
      if (
        ballX > canvas.width - paddleWidth &&
        ballY > johanY &&
        ballY < johanY + paddleHeight
      ) {
        ballSpeedX = -ballSpeedX
      }

      // Scoring
      if (ballX < 0) {
        scoreJohan++
        resetBall()
      }
      if (ballX > canvas.width) {
        scoreAdam++
        resetBall()
      }

      // Johan AI - intentionally bad
      if (ballY > johanY + paddleHeight / 2) {
        johanY += 1.5
      } else {
        johanY -= 1.5
      }
    }

    const resetBall = () => {
      ballX = canvas.width / 2
      ballY = canvas.height / 2
      ballSpeedX = -ballSpeedX
      ballSpeedY = 2 * (Math.random() > 0.5 ? 1 : -1)
    }

    const gameLoop = () => {
      update()
      draw()
      if (scoreAdam >= 3) {
        setTimeout(() => {
          alert("Du slog Johan! Nästa nivå väntar 🍻")
          onClickNextLevel()
        }, 100)
      } else {
        requestAnimationFrame(gameLoop)
      }
    }

    const moveAdamTo = y => {
      adamY = y - paddleHeight / 2
      if (adamY < 0) adamY = 0
      if (adamY > canvas.height - paddleHeight)
        adamY = canvas.height - paddleHeight
    }

    const handleMouseMove = e => {
      const rect = canvas.getBoundingClientRect()
      const root = document.documentElement
      const mouseY = e.clientY - rect.top - root.scrollTop
      moveAdamTo(mouseY)
    }

    const handleTouchMove = e => {
      const rect = canvas.getBoundingClientRect()
      const touchY = e.touches[0].clientY - rect.top
      moveAdamTo(touchY)
    }

    canvas.addEventListener("mousemove", handleMouseMove)
    canvas.addEventListener("touchmove", handleTouchMove, { passive: true })

    courtImage.onload = () => {
      gameLoop()
    }

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove)
      canvas.removeEventListener("touchmove", handleTouchMove)
    }
  }, [])

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Level 2: Padel mot Johan</h2>
      <p>Slå Johan genom att göra 3 poäng! (dra med fingret på mobilen)</p>
      <canvas
        ref={canvasRef}
        width={350}
        height={500}
        style={{
          backgroundColor: "#444",
          border: "2px solid #555",
        }}
      ></canvas>
    </div>
  )
}

export default Level2

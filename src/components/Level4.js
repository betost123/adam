import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { navigate } from "gatsby"

// Replace these with your real images
import emmaImg from "../images/emma.png"
import johanImg from "../images/johansing.png"
import johanImg2 from "../images/johan2.png"
import maxImg from "../images/pot2.png"
import birgittaImg from "../images/angrymom.png"
import lillisImg from "../images/lillis.png"
import bettyImg from "../images/betty.png"
import jonisImg from "../images/jonis.png"
import oskarImg from "../images/oskar.png"
import tildurImg from "../images/tildur.png"
import ojImg from "../images/oj2.png"
import johanfilippaImg from "../images/johanfilippa.png"

const Level4 = ({ onClickNextLevel }) => {
  const canvasRef = useRef(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    const characters = [
      { name: "Emma ❤️", img: emmaImg },
      { name: "Johan", img: johanImg },
      { name: "Max", img: maxImg },
      { name: "Birgitta", img: birgittaImg },
      { name: "Lillis", img: lillisImg },
      { name: "Johan", img: johanImg2 },
      { name: "Johan", img: johanImg },
      { name: "Betty", img: bettyImg },
      { name: "Jonis", img: jonisImg },
      { name: "Oskar", img: oskarImg },
      { name: "Tildur", img: tildurImg },
      { name: "Dum1 och Dum2", img: ojImg },
      { name: "Johan & Filippa", img: johanfilippaImg },
    ]

    // Preload images
    characters.forEach(ch => {
      const image = new Image()
      image.src = ch.img
      ch.imageObj = image
      ch.x = Math.random() * (canvas.width - 75)
      ch.y = Math.random() * (canvas.height - 90)
      ch.dx = (Math.random() - 0.5) * 1.5
      ch.dy = (Math.random() - 0.5) * 1.5
    })

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      characters.forEach(ch => {
        if (ch.imageObj.complete) {
          ctx.drawImage(ch.imageObj, ch.x, ch.y, 50, 70)
        } else {
          ctx.fillStyle = "#ccc"
          ctx.fillRect(ch.x, ch.y, 50, 50)
        }
      })
    }

    function update() {
      characters.forEach(ch => {
        ch.x += ch.dx
        ch.y += ch.dy

        if (ch.x <= 0 || ch.x >= canvas.width - 50) ch.dx *= -1
        if (ch.y <= 0 || ch.y >= canvas.height - 60) ch.dy *= -1
      })
    }

    function gameLoop() {
      update()
      draw()
      requestAnimationFrame(gameLoop)
    }

    function handleClick(e) {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      characters.forEach(ch => {
        if (x >= ch.x && x <= ch.x + 50 && y >= ch.y && y <= ch.y + 50) {
          if (ch.name.includes("Emma")) {
            setMessage("Du hittade Emma! ❤️🍻")
            setTimeout(() => onClickNextLevel(), 1500)
          } else {
            setMessage(`Nope, det är ${ch.name}!`)
            setTimeout(() => setMessage(""), 1000)
          }
        }
      })
    }

    canvas.addEventListener("click", handleClick)
    canvas.addEventListener("touchstart", e => {
      const touch = e.touches[0]
      handleClick({ clientX: touch.clientX, clientY: touch.clientY })
    })

    gameLoop()

    return () => {
      canvas.removeEventListener("click", handleClick)
    }
  }, [])

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Hitta Emma</h2>
      <p>
        Nu har Adam nästan nästan allt han behöver i livet. Men innan han är
        nöjd och kan fira 30-årsdagen måste han hitta Emma!
      </p>
      <canvas
        ref={canvasRef}
        width={350} // fits well on iPhone
        height={500}
        style={{
          backgroundColor: "#F2A98E",
          border: "2px solid white",
        }}
      ></canvas>
      {message && <p style={{ fontWeight: "bold" }}>{message}</p>}
    </div>
  )
}

export default Level4

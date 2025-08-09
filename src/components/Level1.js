import * as React from "react"
import Pot1 from "../images/pot1.png"
import Pot2 from "../images/pot2.png"
import Pot3 from "../images/pot3.png"
import Pot4 from "../images/pot4.png"
import Pot5 from "../images/pot5.png"
import Pot6 from "../images/pot6.png"
import AngryMom from "../images/angrymom.png"
import BabyAdam from "../images/babyadam.png"
import LevelCompleted from "./LevelCompleted"
import styled from "styled-components"

const MyButton = styled.button`
  border-radius: 12px;
  padding: 16px 32px;
  width: 100%;
  font-weight: 700;
  background: linear-gradient(
    88.03deg,
    #ffffff 8.12%,
    #fbe8e1 26.99%,
    #f5b1a9 95.44%
  );
`

const Level1 = ({ onClickNextLevel }) => {
  const [gameStarted, setGameStarted] = React.useState(false)
  const [flippedPots, setFlippedPots] = React.useState([])

  const [gameCompleted, setGameCompleted] = React.useState(false)

  const onClickFlipPot = (potNumber, ms) => {
    console.log(flippedPots)
    if (
      !gameCompleted &&
      flippedPots.length === 5 &&
      !flippedPots.includes(potNumber)
    ) {
      setGameCompleted(true)
    }
    if (flippedPots.includes(potNumber)) {
      return
    }
    setFlippedPots(prev => [...prev, potNumber])

    setTimeout(() => {
      const unflippedPots = flippedPots?.filter(x => x !== potNumber)
      setFlippedPots(unflippedPots)
    }, ms)
  }

  if (gameCompleted) {
    return <LevelCompleted onNextLevel={onClickNextLevel} />
  }

  return (
    <div>
      {!gameStarted && (
        <div>
          <p>
            Flippa alla krukorna innan mamma Birgitta hinner städa upp dem!
            Under någon av krukorna måste det ju finnas en god öl!
          </p>
          <MyButton onClick={() => setGameStarted(true)}>
            Starta spelet
          </MyButton>
        </div>
      )}

      {gameStarted && (
        <div>
          <img
            src={AngryMom}
            style={{
              width: "80%",
              height: "auto",
              objectFit: "contain",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <img
              src={Pot1}
              alt="Pot1"
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("1") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("1", 22000)}
            />
            <img
              src={Pot2}
              alt="Pot1"
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("2") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("2", 20000)}
            />
            <img
              src={Pot3}
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("3") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("3", 28000)}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <img
              src={Pot4}
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("4") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("4", 30000)}
            />
            <img
              src={Pot5}
              alt="Pot1"
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("5") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("5", 30000)}
            />
            <img
              src={Pot6}
              style={{
                width: 60,
                height: 60,
                objectFit: "contain",
                transform:
                  flippedPots.length > 0 &&
                  flippedPots.includes("6") &&
                  "rotate(180deg)",
              }}
              onClick={() => onClickFlipPot("6", 4000)}
            />
          </div>
          <img
            src={BabyAdam}
            style={{
              width: "80%",
              height: "auto",
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </div>
  )
}
export default Level1

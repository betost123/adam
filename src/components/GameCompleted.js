import * as React from "react"
import Adam from "../images/adam2.png"

const GameCompleted = () => {
  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h1>Grattis!</h1>
      <p>Adam har nu allt han behöver i livet och kan fira sin 30-årsdag!</p>
      <p>Tack för att du spelade!</p>
      <img
        src={Adam}
        alt="Adam celebrating"
        style={{ width: "100%", height: "auto" }}
      />
    </div>
  )
}

export default GameCompleted

import * as React from "react"

const LevelCompleted = ({ onNextLevel }) => {
  return (
    <div>
      <h2>Grattis! Du klarade nivån!</h2>
      <p>Du har hjälpt Adam att nå en ny prestation!</p>
      <button onClick={onNextLevel}>Nästa nivå</button>
    </div>
  )
}

export default LevelCompleted

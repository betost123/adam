import * as React from "react"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"

import Layout from "../components/layout"
import Seo from "../components/seo"
import PaperScrollImage from "../images/adam1.png"
import styled from "styled-components"
import Level1 from "../components/Level1"
import Level2 from "../components/Level2"
import Level3 from "../components/Level3"
import Level4 from "../components/Level4"
import GameCompleted from "../components/GameCompleted"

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

const IndexPage = () => {
  const [currentLevel, setCurrentLevel] = React.useState(0)

  return (
    <Layout>
      {currentLevel === 0 && (
        <div>
          <img
            alt="Gatsby logo"
            style={{
              width: "120vw",
              height: "auto",
              margin: 0,
              objectFit: "cover",
            }}
            src={PaperScrollImage}
          />
          <h2>För 30 år sedan föddes världens längsta man.</h2>
          <p>
            Hjälp honom uppnå 30 genom att klara olika utmaningar från hans liv!
          </p>
          <MyButton onClick={() => setCurrentLevel(1)}>Starta spelet</MyButton>
        </div>
      )}
      {currentLevel === 1 && (
        <Level1 onClickNextLevel={() => setCurrentLevel(2)} />
      )}
      {currentLevel === 2 && (
        <Level2 onClickNextLevel={() => setCurrentLevel(3)} />
      )}
      {currentLevel === 3 && (
        <Level3 onClickNextLevel={() => setCurrentLevel(4)} />
      )}
      {currentLevel === 4 && (
        <Level4 onClickNextLevel={() => setCurrentLevel(5)} />
      )}
      {currentLevel === 5 && <GameCompleted />}
    </Layout>
  )
}

export const Head = () => <Seo title="Adam Falk" />

export default IndexPage

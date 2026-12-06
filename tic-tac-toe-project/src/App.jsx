import { useState } from "react";
import GameBoard from "./components/GameBoard";
import Log from "./components/Log";
import Player from "./components/Player";

function App() {
  const [gameTurns, setGameTurns] = useState([]);
  const activePlayerSymbol =
    gameTurns.length === 0 || gameTurns[0].square.player === "O" ? "X" : "O";

  function handleSelectSquare(rowIndex, colIndex) {
    setGameTurns((prevTurns) => {
      const squareIsTaken = prevTurns.some(
        ({ square }) => square.row === rowIndex && square.col === colIndex,
      );

      if (squareIsTaken) {
        return prevTurns;
      }

      const currentPlayer =
        prevTurns.length === 0 || prevTurns[0].square.player === "O"
          ? "X"
          : "O";

      return [
        { square: { row: rowIndex, col: colIndex, player: currentPlayer } },
        ...prevTurns,
      ];
    });
  }

  return (
    <main>
      <div id="game-container">
        <ol id="players" className="highlight-player">
          <Player
            name="Player 1"
            symbol="X"
            isActive={activePlayerSymbol === "X"}
          />
          <Player
            name="Player 2"
            symbol="O"
            isActive={activePlayerSymbol === "O"}
          />
        </ol>
        <GameBoard
          onSelectSquare={handleSelectSquare}
          turns={gameTurns}
        />
      </div>
      <Log turns={gameTurns} />
    </main>
  );
}

export default App;

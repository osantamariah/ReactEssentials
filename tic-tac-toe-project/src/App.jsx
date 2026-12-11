import { useState } from "react";
import GameBoard from "./components/GameBoard";
import GameOver from "./components/GameOver";
import Log from "./components/Log";
import Player from "./components/Player";
import { WINNING_COMBINATIONS } from "./winning-combinations";

function getActivePlayerSymbol(gameTurns) {
  // Las jugadas se guardan de la mas reciente a la mas antigua.
  // Por eso, la primera jugada indica quien jugo al final y quien sigue.
  return gameTurns.length === 0 || gameTurns[0].square.player === "O"
    ? "X"
    : "O";
}

function getWinner(gameTurns) {
  // Reconstruimos un tablero nuevo desde el historial, sin modificar el estado.
  const gameBoard = Array.from({ length: 3 }, () => Array(3).fill(null));

  for (const turn of gameTurns) {
    const {
      square: { row, col, player },
    } = turn;
    gameBoard[row][col] = player;
  }

  // find busca una combinacion ganadora; every exige que cada casilla de esa
  // combinacion tenga el mismo simbolo y que no este vacia.
  const winningCombination = WINNING_COMBINATIONS.find((combination) =>
    combination.every(
      ({ row, column }) =>
        gameBoard[row][column] &&
        gameBoard[row][column] === gameBoard[combination[0].row][combination[0].column],
    ),
  );

  return winningCombination
    ? gameBoard[winningCombination[0].row][winningCombination[0].column]
    : null;
}

function App() {
  // gameTurns guarda el historial; cada actualizacion crea un nuevo array.
  const [gameTurns, setGameTurns] = useState([]);
  const [playerNames, setPlayerNames] = useState({
    X: "Player 1",
    O: "Player 2",
  });
  const activePlayerSymbol = getActivePlayerSymbol(gameTurns);
  const winner = getWinner(gameTurns);
  const isDraw = !winner && gameTurns.length === 9;
  const isGameOver = winner || isDraw;

  function handleSelectSquare(rowIndex, colIndex) {
    // La funcion recibe el estado mas reciente, incluso si React agrupa
    // varias actualizaciones antes de volver a renderizar.
    setGameTurns((prevTurns) => {
      if (getWinner(prevTurns) || prevTurns.length === 9) {
        return prevTurns;
      }

      // some devuelve true si al menos una jugada ya ocupa esta casilla.
      const squareIsTaken = prevTurns.some(
        ({ square }) => square.row === rowIndex && square.col === colIndex,
      );

      if (squareIsTaken) {
        return prevTurns;
      }

      const currentPlayer = getActivePlayerSymbol(prevTurns);

      // Creamos un array nuevo: la jugada reciente va primero y ...prevTurns
      // copia las jugadas anteriores al final, sin alterar el array anterior.
      return [
        { square: { row: rowIndex, col: colIndex, player: currentPlayer } },
        ...prevTurns,
      ];
    });
  }

  function handleRestart() {
    setGameTurns([]);
  }

  function handleChangePlayerName(symbol, newName) {
    // Los corchetes evalúan symbol como nombre de propiedad (X u O).
    // ...prevNames conserva el otro nombre mientras se actualiza ese jugador.
    setPlayerNames((prevNames) => ({
      ...prevNames,
      [symbol]: newName,
    }));
  }

  return (
    <main>
      <div id="game-container">
        <ol id="players" className={isGameOver ? undefined : "highlight-player"}>
          <Player
            name={playerNames.X}
            symbol="X"
            isActive={!isGameOver && activePlayerSymbol === "X"}
            onChangeName={handleChangePlayerName}
          />
          <Player
            name={playerNames.O}
            symbol="O"
            isActive={!isGameOver && activePlayerSymbol === "O"}
            onChangeName={handleChangePlayerName}
          />
        </ol>
        <GameBoard
          onSelectSquare={handleSelectSquare}
          turns={gameTurns}
          disabled={isGameOver}
        />
        {isGameOver && (
          <GameOver
            winner={winner ? playerNames[winner] : null}
            onRestart={handleRestart}
          />
        )}
      </div>
      <Log turns={gameTurns} />
    </main>
  );
}

export default App;

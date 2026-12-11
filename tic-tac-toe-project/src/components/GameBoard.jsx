const initialGameBoard = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

export default function GameBoard({ onSelectSquare, turns, disabled }) {
  // Copiamos cada fila para poder llenarla sin modificar initialGameBoard.
  const gameBoard = initialGameBoard.map((row) => [...row]);

  // Aplicamos el historial a la copia para obtener el tablero actual.
  for (const turn of turns) {
    const {
      square: { row, col, player },
    } = turn;
    gameBoard[row][col] = player;
  }

  return (
    <ol id="game-board">
      {/* map convierte las filas y casillas del tablero en elementos de React. */}
      {gameBoard.map((row, rowIndex) => (
        <li key={rowIndex}>
          <ol>
            {row.map((playerSymbol, colIndex) => (
              <li key={colIndex}>
                <button
                  onClick={() => onSelectSquare(rowIndex, colIndex)}
                  disabled={disabled || playerSymbol !== null}
                >
                  {playerSymbol}
                </button>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}

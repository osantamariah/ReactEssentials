export default function Log({ turns }) {
  return (
    <ol id="log">
      {/* map transforma cada jugada del historial en una linea; no cambia turns. */}
      {turns.map((turn) => (
        <li key={`${turn.square.row}${turn.square.col}`}>
          {turn.square.player} selected {turn.square.row},{turn.square.col}
        </li>
      ))}
    </ol>
  );
}

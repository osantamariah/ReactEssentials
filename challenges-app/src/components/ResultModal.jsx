import { createPortal } from "react-dom";

export default function ResultModal({
  ref,
  result,
  targetTime,
  remainingTime,
  onReset,
}) {
  const score = Math.round((1 - Number(remainingTime) / targetTime) * 100);
  return createPortal(
    <dialog ref={ref} className="result-modal" onClose={onReset}>
      <h2>You {result}</h2>
      {result === "won" && <h2>Your score: {score}</h2>}
      <p>
        The target time was <strong>{targetTime} seconds.</strong>
      </p>
      <p>
        You stopped the timer with{" "}
        <strong>{remainingTime} seconds left.</strong>
      </p>
      <form method="dialog">
        <button>Close</button>
      </form>
    </dialog>,
    document.getElementById("modal")
  );
}

import { useRef, useState } from "react";
import ResultModal from "./ResultModal";

export default function TimerChallenge({ title, targetTime }) {
  // Whether the timer is currently running
  const [timerStarted, setTimerStarted] = useState(false);
  // "won" or "lost", passed to the modal
  const [result, setResult] = useState("lost");
  // Remaining time in ms, shown in the modal
  const [timeRemaining, setTimeRemaining] = useState(targetTime * 1000);

  // Holds the setTimeout id so we can cancel it on stop
  const timerRef = useRef();
  // Records when the challenge started, used to compute elapsed time
  const startTimeRef = useRef();
  // Ref to the <dialog> element so we can call showModal()
  const dialogRef = useRef();

  function handleStart() {
    setTimerStarted(true);
    startTimeRef.current = Date.now();
    setTimeRemaining(targetTime * 1000);
    // Schedule a one-shot timer that fires when time runs out
    timerRef.current = setTimeout(() => {
      setResult("lost");
      setTimeRemaining(0);
      setTimerStarted(false);
      dialogRef.current.showModal();
    }, targetTime * 1000);
  }

  function handleStop() {
    // Cancel the pending timeout so it never fires
    clearTimeout(timerRef.current);
    // Compute how much time was left when stopped
    const remaining = targetTime * 1000 - (Date.now() - startTimeRef.current);
    setTimeRemaining(remaining > 0 ? remaining : 0);
    setResult("won");
    setTimerStarted(false);
    dialogRef.current.showModal();
  }

  function handleReset() {
    setTimerStarted(false);
    setResult("lost");
    setTimeRemaining(targetTime * 1000);
  }

  return (
    <>
      <ResultModal
        ref={dialogRef}
        targetTime={targetTime}
        result={result}
        remainingTime={(timeRemaining / 1000).toFixed(2)}
        onReset={handleReset}
      />
      <section className="challenge">
        <h2>{title}</h2>
        <p className="challenge-time">
          {targetTime} second{targetTime > 1 ? "s" : ""}
        </p>
        <p>
          <button onClick={timerStarted ? handleStop : handleStart}>
            {timerStarted ? "Stop" : "Start"} Challenge
          </button>
        </p>
        <p className={timerStarted ? "active" : undefined}>
          {timerStarted ? "Time is running ..." : "Timer is inactive"}
        </p>
      </section>
    </>
  );
}

import { useRef, useState } from "react";
import ResultModal from "./ResultModal";

export default function TimerChallengeInterval({ title, targetTime }) {
  // Whether the timer is currently running
  const [timerStarted, setTimerStarted] = useState(false);
  // "won" or "lost", passed to the modal
  const [result, setResult] = useState("lost");
  // Remaining time in seconds, updated every tick
  const [timeRemaining, setTimeRemaining] = useState(targetTime);

  // Holds the setInterval id so we can cancel it on stop
  const intervalRef = useRef();
  // Records when the challenge started, used to compute elapsed time
  const startTimeRef = useRef();
  // Ref to the <dialog> element so we can call showModal()
  const dialogRef = useRef();

  function handleStart() {
    setTimerStarted(true);
    setResult("lost");
    startTimeRef.current = Date.now();
    setTimeRemaining(targetTime);
    // Tick once per second, decrementing the remaining time
    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Time ran out: clear the interval and show the modal as a loss
          clearInterval(intervalRef.current);
          setResult("lost");
          setTimerStarted(false);
          dialogRef.current?.showModal();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  function handleStop() {
    // Cancel the repeating interval so it stops ticking
    clearInterval(intervalRef.current);
    // Compute how much time was left when stopped
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const remaining = Math.max(targetTime - elapsed, 0);
    setTimeRemaining(remaining);
    setResult("won");
    setTimerStarted(false);
    dialogRef.current?.showModal();
  }

  function handleReset() {
    setTimerStarted(false);
    setResult("lost");
    setTimeRemaining(targetTime);
  }

  return (
    <>
      <ResultModal
        ref={dialogRef}
        targetTime={targetTime}
        result={result}
        remainingTime={timeRemaining}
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
          {timerStarted ? `Time left: ${timeRemaining}s` : "Timer is inactive"}
        </p>
      </section>
    </>
  );
}

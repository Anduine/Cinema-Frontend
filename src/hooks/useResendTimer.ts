import { useCallback, useEffect, useState } from "react";

export const useResendTimer = (initialSeconds = 60) => {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const intervalId = setInterval(() => {
      setSecondsLeft((prevSeconds) => prevSeconds - 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [secondsLeft]);

  const startTimer = useCallback(
    (seconds = initialSeconds) => {
      setSecondsLeft(seconds);
    },
    [initialSeconds],
  );

  return {
    secondsLeft,
    canResend: secondsLeft <= 0,
    startTimer,
  };
};

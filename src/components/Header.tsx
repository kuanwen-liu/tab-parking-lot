import { useState, useEffect } from 'react';

export function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header className="border-b border-terminal-green/30 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold text-glow-strong flex items-center gap-2">
          <span className="text-terminal-green-bright">TAB_PARKING_LOT</span>
          <span className="text-terminal-green-dim">//</span>
          <span className="cursor-blink">_</span>
        </h1>
        <div className="text-sm text-terminal-green-dim tabular-nums">
          {currentTime.toLocaleTimeString('en-US', { hour12: false })}
        </div>
      </div>
    </header>
  );
}

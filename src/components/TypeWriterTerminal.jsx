import React, { useState, useEffect } from "react";
import { FaTerminal } from "react-icons/fa";

const SNIPPETS = [
  {
    id: "01",
    prefix: "learn",
    args: "(cpp, dsa, problem-solving)",
    comment: "// learn. code. grow.",
    glow: "from-emerald-500/20 to-transparent",
  },
  {
    id: "02",
    prefix: "recode",
    args: "--compete --climb=leaderboard",
    comment: "// coding contest",
    glow: "from-[#58CDFF]/20 to-transparent",
  },
  {
    id: "03",
    prefix: "icpc",
    args: "--regionals --team=nitdgp",
    comment: "// road to finals",
    glow: "from-amber-400/20 to-transparent",
  },
];

const TypeWriterTerminal = () => {
  const [idx, setIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const active = SNIPPETS[idx];
  const fullCommand = `${active.prefix} ${active.args}`;
  const isDone = !isDeleting && charCount === fullCommand.length;

  useEffect(() => {
    let timeoutId;

    if (!isDeleting && charCount < fullCommand.length) {
      // Typing forward with natural keystroke cadence
      const jitter = Math.floor(Math.random() * 35) + 30;
      timeoutId = setTimeout(() => {
        setCharCount((prev) => prev + 1);
      }, jitter);
    } else if (!isDeleting && charCount === fullCommand.length) {
      // Hold completed sentence before backspacing
      timeoutId = setTimeout(() => {
        setIsDeleting(true);
      }, 2200);
    } else if (isDeleting && charCount > 0) {
      // Fast, crisp backspace deletion character-by-character
      timeoutId = setTimeout(() => {
        setCharCount((prev) => prev - 1);
      }, 22);
    } else if (isDeleting && charCount === 0) {
      // Brief pause at empty prompt, then switch to next command
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setIdx((prev) => (prev + 1) % SNIPPETS.length);
      }, 250);
    }

    return () => clearTimeout(timeoutId);
  }, [charCount, isDeleting, fullCommand]);

  const handleManualCycle = () => {
    setIsDeleting(false);
    setCharCount(0);
    setIdx((prev) => (prev + 1) % SNIPPETS.length);
  };

  const typedPrefix = fullCommand.slice(
    0,
    Math.min(charCount, active.prefix.length),
  );
  const typedRest =
    charCount > active.prefix.length
      ? fullCommand.slice(active.prefix.length, charCount)
      : "";

  return (
    <div className="mt-6 w-full max-w-[560px] mx-auto lg:mx-0 group">
      {/* Outer Specular Gradient Border (Constant Width) */}
      <div className="relative w-full p-[1px] rounded-2xl bg-gradient-to-r from-[#58CDFF]/40 via-white/15 to-indigo-400/30 shadow-[0_12px_35px_-5px_rgba(0,0,0,0.65)]">
        {/* Subtle Top Edge Light Reflection */}
        <div className="absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#58CDFF]/80 to-transparent" />

        <div
          onClick={handleManualCycle}
          title="Click for next command"
          className="relative w-full flex items-center gap-3 px-4 py-2.5 rounded-[15px] bg-[#060A16]/95 backdrop-blur-xl cursor-pointer select-none overflow-hidden"
        >
          {/* Ambient Reactive Glow behind Prompt */}
          <div
            className={`absolute inset-y-0 left-0 w-36 bg-gradient-to-r ${active.glow} opacity-50 pointer-events-none transition-all duration-500`}
          />

          {/* Left Segment: Fixed Powerline Pill */}
          <div className="relative z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-mono text-[11px] font-semibold text-[#58CDFF] shrink-0">
            <FaTerminal className="text-[10px]" />
            <span>~/rec</span>
          </div>

          {/* Center: Fixed-Width Command Track (Zero Layout Shift) */}
          <div className="relative z-10 flex-1 min-w-0 flex items-center font-mono text-xs sm:text-sm text-left overflow-hidden whitespace-nowrap">
            <span className="text-slate-500 mr-2 shrink-0">❯</span>

            <span className="text-[#58CDFF] font-semibold">{typedPrefix}</span>
            <span className="text-slate-200">{typedRest}</span>

            {/* Blinking Block Cursor */}
            <span
              className={`inline-block w-[7px] h-4 bg-[#58CDFF] shadow-[0_0_8px_#58CDFF] shrink-0 ${
                charCount > 0 ? "ml-0.5" : "ml-0"
              } animate-pulse`}
            />

            {/* Inline Faded Comment (appears once fully typed, hides immediately when backspacing starts) */}
            <span
              className={`hidden md:inline-block ml-3 text-xs text-slate-500 italic truncate transition-opacity duration-200 ${
                isDone ? "opacity-100" : "opacity-0"
              }`}
            >
              {active.comment}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypeWriterTerminal;

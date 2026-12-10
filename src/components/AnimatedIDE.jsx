import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTerminal, FaCode, FaFileCode, FaFolderOpen, FaPlay, FaBug, FaServer } from "react-icons/fa";

const codeSnippets = [
  {
    file: "recursion_core.cpp",
    language: "cpp",
    code: `// RECursion Core Engine - NIT Durgapur
#include <bits/stdc++.h>
using namespace std;

class RECursionEngine {
    vector<string> members;
    int contestsHosted = 70;
    int teachingHours = 594;

public:
    void recruit(string name) {
        members.push_back(name);
        cout << "Welcome " << name << " to RECursion!\\n";
    }
    
    void hostContest(string name) {
        contestsHosted++;
        cout << "Contest: " << name << " live!\\n";
    }
    
    int getImpact() const {
        return teachingHours * members.size();
    }
};

int main() {
    RECursionEngine club;
    club.recruit("Coder_01");
    club.recruit("AlgoZenith");
    club.hostContest("RECode 2024");
    cout << "Total Impact: " << club.getImpact() << "\\n";
    return 0;
}`,
    linesToHighlight: [8, 15, 22]
  },
  {
    file: "algo_training.py",
    language: "python",
    code: `# RECursion Algorithmic Training Module
# From basics to ACM-ICPC level

class TrainingPath:
    def __init__(self):
        self.levels = [
            "Syntax & I/O",
            "Control Structures", 
            "Data Structures",
            "Algorithms",
            "Graph Theory",
            "Dynamic Programming",
            "Advanced Topics"
        ]
        self.current_level = 0
        self.students_trained = 2000
    
    def advance(self, student):
        if self.current_level < len(self.levels):
            topic = self.levels[self.current_level]
            print(f" {student} mastering: {topic}")
            self.current_level += 1
            self.students_trained += 1
        else:
            print(f" {student} ready for ICPC!")
    
    def get_stats(self):
        return {
            "years": 10,
            "hours": 594,
            "contests": 69,
            "community": self.students_trained
        }

# Initialize training
recursion = TrainingPath()
recursion.advance("New Recruit")
print(f"Club Stats: {recursion.get_stats()}")`,
    linesToHighlight: [5, 14, 25]
  },
  {
    file: "contest_engine.js",
    language: "javascript",
    code: `// RECursion Contest Platform
// Real-time judge system for NIT Durgapur

class ContestEngine {
  constructor() {
    this.activeContests = new Map();
    this.problems = [
      "Two Sum II",
      "Graph Traversal", 
      "DP Optimization",
      "Segment Tree Beats",
      "Flow Networks"
    ];
    this.participants = 2000;
  }
  
  async startContest(name, duration) {
    const contest = {
      name,
      duration,
      startTime: Date.now(),
      submissions: [],
      leaderboard: []
    };
    
    this.activeContests.set(name, contest);
    console.log(\` \${name} started! \${this.participants} coders registered\`);
    
    // Auto-rank every 30s
    this.rankLoop(name);
    return contest;
  }
  
  rankLoop(contestName) {
    const interval = setInterval(() => {
      const contest = this.activeContests.get(contestName);
      if (!contest || Date.now() > contest.startTime + contest.duration) {
        clearInterval(interval);
        this.finalize(contestName);
        return;
      }
      this.updateLeaderboard(contest);
    }, 30000);
  }
  
  submit(contestName, user, problem, code) {
    // Simulated judging...
    const verdict = Math.random() > 0.3 ? "AC" : "WA";
    console.log(\` \${user}: \${problem} -> \${verdict}\`);
    return verdict;
  }
}

const engine = new ContestEngine();
engine.startContest("CodeSprint 2024", 3 * 60 * 60 * 1000);`,
    linesToHighlight: [8, 18, 32]
  }
];

const terminalOutput = [
  { type: "info", text: "RECursion IDE v2.4.1 initialized" },
  { type: "info", text: "Loading club configuration..." },
  { type: "success", text: "Connected to NITD Code Runner" },
  { type: "success", text: "594+ teaching hours loaded" },
  { type: "success", text: "70+ contests database ready" },
  { type: "success", text: "2000+ members synced" },
  { type: "info", text: "Starting live session..." },
  { type: "command", text: "./recursion --train --level=advanced" },
  { type: "output", text: " Target: ACM-ICPC Regionals" },
  { type: "output", text: " Next topic: Segment Tree " },
  { type: "output", text: "⚡ Practice problem assigned" },
  { type: "command", text: "./recursion --contest --upcoming" },
];

const KEYWORDS = {
  cpp: ["include", "using", "namespace", "class", "public", "private", "void", "int", "bool", "auto", "string", "vector", "cout", "endl", "return", "const", "new", "this"],
  python: ["class", "def", "self", "return", "if", "else", "elif", "for", "while", "in", "import", "from", "as", "print", "len", "range"],
  javascript: ["class", "constructor", "async", "await", "const", "let", "var", "function", "return", "if", "else", "for", "while", "new", "this", "console", "log", "Map"]
};

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/ /g, "&nbsp;").replace(/\t/g, "&nbsp;&nbsp;&nbsp;&nbsp;");

const CURSOR_HTML =
  "<span class=\"ide-caret\" style=\"display:inline-block;width:7px;height:1.15em;vertical-align:text-bottom;margin-left:1px;background:#58CDFF\"></span>";

// Builds one HTML string per line. Pure function, no React state.
function highlightLine(line, language) {
  const kw = KEYWORDS[language] || [];
  const quotes = language === "javascript" ? ["\"", "'", "`"] : ["\"", "'"];
  let out = "";
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // comments
    if ((language !== "python" && ch === "/" && line[i + 1] === "/") || (language === "python" && ch === "#")) {
      out += `<span style="color:#6A9955">${esc(line.slice(i))}</span>`;
      break;
    }

    // C++ preprocessor
    if (language === "cpp" && ch === "#") {
      const m = line.slice(i).match(/^#\w+/);
      if (m) {
        out += `<span style="color:#C586C0">${esc(m[0])}</span>`;
        i += m[0].length;
        continue;
      }
    }

    // strings
    if (quotes.includes(ch)) {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) {
        if (line[j] === "\\") j++;
        j++;
      }
      out += `<span style="color:#CE9178">${esc(line.slice(i, j + 1))}</span>`;
      i = j + 1;
      continue;
    }

    // numbers
    const num = line.slice(i).match(/^\d+/);
    if (num) {
      out += `<span style="color:#B5CEA8">${esc(num[0])}</span>`;
      i += num[0].length;
      continue;
    }

    // identifiers
    const id = line.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
    if (id) {
      const word = id[0];
      const isFn = line.slice(i + word.length).trimStart().startsWith("(");
      if (isFn) out += `<span style="color:#DCDCAA">${esc(word)}</span>`;
      else if (kw.includes(word)) out += `<span style="color:#C586C0">${esc(word)}</span>`;
      else out += esc(word);
      i += word.length;
      continue;
    }

    out += esc(ch);
    i++;
  }
  return out;
}

function CodeView({ code, language, activeLine, showCaret }) {
  const lines = code.split("\n");
  const html = lines
    .map((line, idx) => {
      const isActive = idx === activeLine;
      const isLast = idx === lines.length - 1;
      const bg = isActive ? "background:rgba(88,205,255,0.08);" : "";
      // &nbsp; keeps empty lines from collapsing to zero height
      const content = (highlightLine(line, language) || "&nbsp;") + (isLast && showCaret ? CURSOR_HTML : "");
      return `<div style="height:1.6em;line-height:1.6;white-space:pre;${bg}">${content}</div>`;
    })
    .join("");
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function AnimatedIDE() {
  const [activeFile, setActiveFile] = useState(0);
  const [displayedCode, setDisplayedCode] = useState("");
  const [terminalLines, setTerminalLines] = useState([]);
  const [highlightRow, setHighlightRow] = useState(-1);
  const [typing, setTyping] = useState(true);

  const codeScrollRef = useRef(null);
  const terminalScrollRef = useRef(null);

  // One effect owns the whole typing -> terminal -> next-file cycle.
  // The cleanup cancels every pending timer, so clicking a tab, or React
  // StrictMode's double-mount, can never leave a second loop running.
  useEffect(() => {
    const snippet = codeSnippets[activeFile];
    const fullCode = snippet.code;
    let cancelled = false;
    let timer = null;
    let charIndex = 0;
    let termIndex = 0;

    setDisplayedCode("");
    setHighlightRow(-1);
    setTerminalLines([]);
    setTyping(true);

    const later = (fn, ms) => {
      timer = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
    };

    const nextTerminalLine = () => {
      if (termIndex < terminalOutput.length) {
        const line = terminalOutput[termIndex];
        termIndex += 1;
        setTerminalLines((prev) => [...prev, line]);
        later(nextTerminalLine, line.type === "command" ? 1000 : line.type === "output" ? 500 : 350);
      } else {
        later(() => setActiveFile((prev) => (prev + 1) % codeSnippets.length), 3000);
      }
    };

    const typeNext = () => {
      if (charIndex < fullCode.length) {
        // type a small burst per tick so it feels fast but smooth
        const burst = 2;
        charIndex = Math.min(charIndex + burst, fullCode.length);
        const typed = fullCode.slice(0, charIndex);
        const lineNo = typed.split("\n").length;
        setDisplayedCode(typed);
        if (snippet.linesToHighlight.includes(lineNo)) setHighlightRow(lineNo - 1);
        const lastChar = typed[typed.length - 1];
        later(typeNext, lastChar === "\n" ? 60 : Math.random() * 25 + 12);
      } else {
        setTyping(false);
        later(nextTerminalLine, 1000);
      }
    };

    later(typeNext, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeFile]);

  // Keep the newest code line in view
  useEffect(() => {
    const el = codeScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [displayedCode]);

  // Keep the newest terminal line in view
  useEffect(() => {
    const el = terminalScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [terminalLines]);

  const getLanguageColor = (lang) => {
    const colors = { cpp: "#00599C", python: "#3776AB", javascript: "#F7DF1E" };
    return colors[lang] || "#58CDFF";
  };

  const snippet = codeSnippets[activeFile];
  const lineCount = displayedCode ? displayedCode.split("\n").length : 1;
  const lastLineLen = displayedCode.split("\n").pop()?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col w-full max-w-4xl h-[450px] sm:h-[490px] lg:h-[520px] rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(145deg, #0D1117 0%, #161B22 50%, #0D1117 100%)",
        border: "1px solid rgba(88, 205, 255, 0.15)",
        boxShadow: `
          0 0 0 1px rgba(88, 205, 255, 0.08),
          0 8px 32px rgba(0, 0, 0, 0.5),
          0 0 60px rgba(88, 205, 255, 0.06),
          inset 0 1px 0 rgba(255, 255, 255, 0.03)
        `
      }}
    >
      <style>{`
        @keyframes ide-blink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
        .ide-caret { animation: ide-blink 1.06s steps(1) infinite; }
        .ide-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
        .ide-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.2); border-radius: 4px; }
        
        /* Hide scrollbar for Chrome, Safari and Opera */
        .no-scrollbar::-webkit-scrollbar { display: none; }
        /* Hide scrollbar for IE, Edge and Firefox */
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at 20% 20%, rgba(88, 205, 255, 0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(34, 197, 94, 0.06) 0%, transparent 50%)"
      }} />

      {/* Top Bar */}
      <div className="relative z-10 shrink-0 flex items-center justify-between h-11 px-3 border-b" style={{
        borderColor: "rgba(255,255,255,0.08)",
        background: "linear-gradient(180deg, rgba(22, 27, 34, 0.95) 0%, rgba(13, 17, 23, 0.9) 100%)",
        backdropFilter: "blur(20px)"
      }}>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(255,95,86,0.4)]" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80 shadow-[0_0_8px_rgba(255,189,46,0.4)]" />
          <div className="w-3 h-3 rounded-full bg-green-500/80 shadow-[0_0_8px_rgba(40,205,65,0.4)]" />
        </div>

        <div className="flex items-center gap-1 px-2 h-full min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {codeSnippets.map((s, i) => (
            <motion.button
              key={s.file}
              onClick={() => setActiveFile(i)}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-mono text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
              style={{
                background: activeFile === i ? "rgba(88, 205, 255, 0.12)" : "transparent",
                // borderBottom: activeFile === i ? "2px solid #58CDFF" : "2px solid transparent"
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaFileCode className="text-[10px]" style={{ color: getLanguageColor(s.language) }} />
              <span>{s.file}</span>
              {activeFile === i && (
                <motion.div
                  layoutId="tabIndicator"
                  className="absolute bottom-0 left-1 right-1 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(90deg, #58CDFF, #22C55E)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="w-px h-5 bg-white/10 mx-1" />
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300">
            <FaBug className="text-[11px]" /> Debug
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-black bg-[#58CDFF] shadow-[0_0_12px_rgba(88,205,255,0.4)]">
            <FaPlay className="text-[11px]" /> Run
          </button>
        </div>
      </div>

      {/* Editor Area: editor on top, terminal at the bottom */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Sidebar */}
        {/* Sidebar */}
        <div className="hidden lg:flex w-10 shrink-0 border-r flex-col items-center py-3 gap-3" style={{
          borderColor: "rgba(255,255,255,0.06)",
          background: "rgba(13, 17, 23, 0.6)"
        }}>
          <button className="p-2 rounded-lg text-slate-500" title="Explorer">
            <FaFolderOpen className="text-[14px]" />
          </button>
          <button className="p-2 rounded-lg text-slate-500" title="Search">
            <FaCode className="text-[14px]" />
          </button>
          <button className="p-2 rounded-lg text-slate-500" title="Source Control">
            <FaServer className="text-[14px]" />
          </button>
          <button className="p-2 rounded-lg text-slate-500" title="Extensions">
            <FaPlay className="text-[14px]" />
          </button>
        </div>

        {/* Main Editor */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col relative">
          {/* This single container scrolls (both axes) so line numbers and code stay aligned */}
          <div
            ref={codeScrollRef}
            className="ide-scroll flex-1 min-h-0 overflow-auto flex"
            style={{
              fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
              fontSize: "13px",
              lineHeight: 1.6,
              color: "#E2E8F0",
              tabSize: 4
            }}
          >
            {/* Line numbers */}
            <div className="w-12 shrink-0 px-2 py-4 text-right select-none border-r sticky left-0" style={{
              borderColor: "rgba(255,255,255,0.04)",
              background: "#0E1218",
              zIndex: 1
            }}>
              {Array.from({ length: lineCount }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: "1.6em",
                    color: i === highlightRow ? "#58CDFF" : "rgba(148, 163, 184, 0.5)",
                    fontWeight: i === highlightRow ? 700 : 400
                  }}
                >
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Code */}
            <div className="py-4 px-4" style={{ minWidth: "max-content" }}>
              <CodeView
                code={displayedCode}
                language={snippet.language}
                activeLine={highlightRow}
                showCaret={true}
              />
            </div>
          </div>
        </div>

        </div>

        {/* Terminal Panel (bottom) */}
        <div className="relative flex flex-col shrink-0 w-full h-36 sm:h-40 border-t overflow-hidden" style={{
          borderColor: "rgba(255,255,255,0.06)",
          background: "linear-gradient(180deg, #0D1117 0%, #0A0D12 100%)"
        }}>
          <div className="shrink-0 flex items-center justify-between h-9 px-3 border-b" style={{
            borderColor: "rgba(255,255,255,0.06)",
            background: "rgba(13, 17, 23, 0.8)"
          }}>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#58CDFF]" style={{ boxShadow: "0 0 8px #58CDFF" }} />
              <span className="text-xs font-mono text-slate-400">TERMINAL</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#58CDFF]/20 text-[#58CDFF] font-mono">
                RECursion Shell
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-1.5 rounded text-slate-500" title="Clear">
                <FaTerminal className="text-[11px]" />
              </button>
              <button className="p-1.5 rounded text-slate-500" title="Kill">
                <FaCode className="text-[11px]" />
              </button>
            </div>
          </div>

          <div
            ref={terminalScrollRef}
            className="ide-scroll flex-1 min-h-0 overflow-y-auto p-3"
            style={{
              fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
              fontSize: "12px",
              lineHeight: 1.7
            }}
          >
            <AnimatePresence initial={false}>
              {terminalLines.map((line, i) => (
                <motion.div
                  key={`${activeFile}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-2 px-1 py-0.5"
                  style={{
                    color: line.type === "success" ? "#22C55E" :
                           line.type === "error" ? "#EF4444" :
                           line.type === "command" ? "#F59E0B" :
                           line.type === "output" ? "#58CDFF" : "#94A3B8"
                  }}
                >
                  <span className="text-slate-500 shrink-0">
                    {line.type === "command" ? "$" : line.type === "success" ? "✓" : line.type === "info" ? "→" : "›"}
                  </span>
                  <span className="whitespace-pre-wrap break-all flex-1">{line.text}</span>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="flex items-start gap-2 px-1 py-0.5">
              <span className="text-[#58CDFF] shrink-0">$</span>
              <span className="ide-caret" style={{ display: "inline-block", width: "7px", height: "1.15em", background: "#58CDFF" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="relative z-10 shrink-0 flex items-center justify-between h-7 px-3 border-t text-xs" style={{
        borderColor: "rgba(255,255,255,0.05)",
        background: "rgba(13, 17, 23, 0.9)",
        color: "#8B949E"
      }}>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <FaCode className="text-[10px]" style={{ color: getLanguageColor(snippet.language) }} />
            {snippet.language.toUpperCase()}
          </span>
          <span className="flex items-center gap-1 text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            UTF-8
          </span>
          <span className="text-slate-500">LF</span>
          <span className="text-slate-500 hidden sm:inline">Spaces: 4</span>
        </div>
        
      </div>

      {/* Floating badge */}
      
    </motion.div>
  );
}
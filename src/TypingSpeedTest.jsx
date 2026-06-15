import { useState, useEffect, useRef, useCallback } from "react";

const PARAGRAPHS = [
  "The quick brown fox jumps over the lazy dog near the riverbank every single morning without fail.",
  "Practice makes perfect and consistency is the key to mastering any new skill you want to learn.",
  "Coding is not just about writing instructions for computers but also about solving real world problems.",
  "A journey of a thousand miles begins with a single step taken boldly in the right direction.",
  "React is a powerful JavaScript library for building fast and interactive user interfaces efficiently.",
  "Success is not the destination but the journey and all the lessons you learn along the way.",
  "Every great developer was once a beginner who refused to give up when things got difficult.",
  "The best way to predict the future is to create it through hard work and dedicated effort.",
  "Learning to type faster can significantly improve your productivity as a developer every single day.",
  "Technology is constantly evolving and those who keep learning will always stay ahead of the curve.",
];

const DURATION = 60;

function getRandomParagraph(exclude) {
  const pool = PARAGRAPHS.filter((p) => p !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function TypingSpeedTest() {
  const [paragraph, setParagraph] = useState(() => getRandomParagraph(""));
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalTyped, setTotalTyped] = useState(0);
  const [bestWpm, setBestWpm] = useState(() => {
    try { return parseInt(localStorage.getItem("typing_best_wpm") || "0"); } catch { return 0; }
  });
  const intervalRef = useRef(null);
  const inputRef = useRef(null);

  const computeStats = useCallback((typed, para) => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === para[i]) correct++;
    }
    const elapsed = DURATION - timeLeft || 1;
    const words = correct / 5;
    const wpmVal = Math.round((words / elapsed) * 60);
    const acc = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    setWpm(wpmVal);
    setAccuracy(acc);
    setCorrectChars(correct);
    setTotalTyped(typed.length);
    return { wpmVal, acc };
  }, [timeLeft]);

  const endTest = useCallback((typed) => {
    clearInterval(intervalRef.current);
    setFinished(true);
    setStarted(false);
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === paragraph[i]) correct++;
    }
    const words = correct / 5;
    const wpmVal = Math.round((words / DURATION) * 60);
    const acc = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 0;
    setWpm(wpmVal);
    setAccuracy(acc);
    setCorrectChars(correct);
    setTotalTyped(typed.length);
    if (wpmVal > bestWpm) {
      setBestWpm(wpmVal);
      try { localStorage.setItem("typing_best_wpm", wpmVal); } catch {}
    }
  }, [paragraph, bestWpm]);

  useEffect(() => {
    if (started) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setFinished(true);
            setStarted(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [started]);

  useEffect(() => {
    if (timeLeft === 0 && !finished) {
      endTest(input);
    }
  }, [timeLeft, finished, endTest, input]);

  const handleInput = (e) => {
    const val = e.target.value;
    if (!started && !finished && val.length > 0) {
      setStarted(true);
    }
    if (finished) return;
    setInput(val);
    computeStats(val, paragraph);
    if (val.length >= paragraph.length) {
      endTest(val);
    }
  };

  const restart = () => {
    clearInterval(intervalRef.current);
    const newPara = getRandomParagraph(paragraph);
    setParagraph(newPara);
    setInput("");
    setTimeLeft(DURATION);
    setStarted(false);
    setFinished(false);
    setWpm(0);
    setAccuracy(100);
    setCorrectChars(0);
    setTotalTyped(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const renderParagraph = () => {
    return paragraph.split("").map((char, i) => {
      let color = "var(--c-untyped)";
      let bg = "transparent";
      if (i < input.length) {
        color = input[i] === char ? "var(--c-correct)" : "var(--c-wrong)";
        if (input[i] !== char) bg = "var(--c-wrong-bg)";
      }
      if (i === input.length) bg = "var(--c-cursor)";
      return (
        <span key={i} style={{ color, background: bg, borderRadius: "2px", transition: "color 0.05s" }}>
          {char}
        </span>
      );
    });
  };

  const progress = ((DURATION - timeLeft) / DURATION) * 100;
  const liveWpm = started ? wpm : 0;
  const liveAcc = started ? accuracy : 100;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <style>{`
        :root {
          --bg: #0f1117;
          --surface: #1a1d27;
          --border: #2a2d3a;
          --accent: #e2b714;
          --accent-dim: rgba(226,183,20,0.12);
          --text: #d1d5e0;
          --muted: #5a5f72;
          --c-correct: #e2b714;
          --c-wrong: #ca4754;
          --c-wrong-bg: rgba(202,71,84,0.18);
          --c-untyped: #5a5f72;
          --c-cursor: rgba(226,183,20,0.35);
          --radius: 10px;
          --font-mono: 'Courier New', Courier, monospace;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg); }
        .app { width: 100%; max-width: 700px; }
        .header { text-align: center; margin-bottom: 32px; }
        .logo { font-size: 13px; font-weight: 600; letter-spacing: 0.15em; color: var(--accent); text-transform: uppercase; margin-bottom: 6px; }
        .subtitle { font-size: 13px; color: var(--muted); }
        .stats-row { display: flex; gap: 12px; margin-bottom: 20px; justify-content: center; }
        .stat-card { flex: 1; max-width: 150px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 10px; text-align: center; }
        .stat-value { font-size: 28px; font-weight: 700; color: var(--accent); font-family: var(--font-mono); line-height: 1; margin-bottom: 4px; }
        .stat-label { font-size: 11px; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
        .timer-bar { height: 3px; background: var(--border); border-radius: 2px; margin-bottom: 20px; overflow: hidden; }
        .timer-fill { height: 100%; background: var(--accent); border-radius: 2px; transition: width 1s linear; }
        .paragraph-box { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 22px 24px; font-family: var(--font-mono); font-size: 17px; line-height: 1.8; color: var(--muted); letter-spacing: 0.02em; margin-bottom: 16px; user-select: none; cursor: text; position: relative; }
        .paragraph-box.active { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent-dim); }
        textarea.typing-input { width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 18px; font-family: var(--font-mono); font-size: 15px; color: var(--text); resize: none; outline: none; transition: border-color 0.2s; height: 72px; }
        textarea.typing-input:focus { border-color: var(--accent); }
        textarea.typing-input::placeholder { color: var(--muted); }
        .btn { display: block; width: 100%; margin-top: 14px; padding: 13px; background: var(--accent); color: #0f1117; font-weight: 700; font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; border: none; border-radius: var(--radius); cursor: pointer; transition: opacity 0.15s; }
        .btn:hover { opacity: 0.88; }
        .result-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 28px 24px; text-align: center; margin-bottom: 16px; }
        .result-wpm { font-size: 72px; font-weight: 800; color: var(--accent); font-family: var(--font-mono); line-height: 1; }
        .result-label { font-size: 12px; color: var(--muted); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 20px; margin-top: 4px; }
        .result-grid { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
        .result-item { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 10px 20px; }
        .result-item-val { font-size: 22px; font-weight: 700; color: var(--text); font-family: var(--font-mono); }
        .result-item-lbl { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.07em; }
        .best-badge { display: inline-block; background: var(--accent-dim); color: var(--accent); border: 1px solid var(--accent); border-radius: 20px; font-size: 11px; font-weight: 700; padding: 3px 10px; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 14px; }
        .hint { font-size: 12px; color: var(--muted); text-align: center; margin-top: 10px; }
      `}</style>

      <div className="app">
        <div className="header">
          <div className="logo">⌨ TypeRacer</div>
          <div className="subtitle">Test your typing speed in 60 seconds</div>
        </div>

        {!finished ? (
          <>
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">{timeLeft}</div>
                <div className="stat-label">Seconds</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{liveWpm}</div>
                <div className="stat-label">WPM</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{liveAcc}%</div>
                <div className="stat-label">Accuracy</div>
              </div>
              {bestWpm > 0 && (
                <div className="stat-card">
                  <div className="stat-value" style={{ color: "var(--text)" }}>{bestWpm}</div>
                  <div className="stat-label">Best WPM</div>
                </div>
              )}
            </div>

            <div className="timer-bar">
              <div className="timer-fill" style={{ width: `${100 - progress}%` }} />
            </div>

            <div
              className={`paragraph-box ${started ? "active" : ""}`}
              onClick={() => inputRef.current?.focus()}
            >
              {renderParagraph()}
            </div>

            <textarea
              ref={inputRef}
              className="typing-input"
              value={input}
              onChange={handleInput}
              placeholder={started ? "" : "Start typing to begin the test..."}
              disabled={finished}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />

            {started && (
              <button className="btn" style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", marginTop: "10px" }} onClick={restart}>
                Restart
              </button>
            )}
            {!started && (
              <div className="hint">Just start typing — the timer starts automatically</div>
            )}
          </>
        ) : (
          <>
            <div className="result-card">
              {wpm >= bestWpm && bestWpm > 0 && (
                <div className="best-badge">🏆 New best!</div>
              )}
              <div className="result-wpm">{wpm}</div>
              <div className="result-label">Words per minute</div>
              <div className="result-grid">
                <div className="result-item">
                  <div className="result-item-val">{accuracy}%</div>
                  <div className="result-item-lbl">Accuracy</div>
                </div>
                <div className="result-item">
                  <div className="result-item-val">{correctChars}</div>
                  <div className="result-item-lbl">Correct chars</div>
                </div>
                <div className="result-item">
                  <div className="result-item-val">{totalTyped}</div>
                  <div className="result-item-lbl">Total typed</div>
                </div>
                {bestWpm > 0 && (
                  <div className="result-item">
                    <div className="result-item-val" style={{ color: "var(--accent)" }}>{bestWpm}</div>
                    <div className="result-item-lbl">Personal best</div>
                  </div>
                )}
              </div>
            </div>
            <button className="btn" onClick={restart}>Try again</button>
          </>
        )}
      </div>
    </div>
  );
}

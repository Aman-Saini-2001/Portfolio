import { useEffect, useRef, useState } from "react";

function splitIntoChunks(text, maxLen = 180) {
  const sentences = text.match(/[^.!?।\n]+[.!?।]*/g) || [text];
  const chunks = [];
  let current = "";
  for (const s of sentences) {
    if ((current + s).length > maxLen && current) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += " " + s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

// function getPageText(targetSelector) {
//   const root =
//     (targetSelector && document.querySelector(targetSelector)) ||
//     document.querySelector("main") ||
//     document.body;

//   const clone = root.cloneNode(true);
//   clone
//     .querySelectorAll("script, style, noscript, svg, [data-no-speech], [aria-hidden='true']")
//     .forEach((el) => el.remove());

//   // innerText clone par kaam nahi karta, isliye textContent + spacing
//   return (clone.textContent || "").replace(/\s+/g, " ").trim();
// }
function getPageText(targetSelector) {
  const root =
    (targetSelector && document.querySelector(targetSelector)) ||
    document.querySelector("main") ||
    document.body;

  const clone = root.cloneNode(true);
  clone
    .querySelectorAll("script, style, noscript, svg, [data-no-speech], [aria-hidden='true']")
    .forEach((el) => el.remove());

  // Headings ke baad pause (full stop), baaki elements ke baad space
  clone.querySelectorAll("h1, h2, h3").forEach((el) => el.append(". "));
  clone
    .querySelectorAll("p, div, span, a, button, label, li, article, section")
    .forEach((el) => el.append(" "));

  return (clone.textContent || "").replace(/\s+/g, " ").trim();
}

export default function ReadAloud({ targetSelector = "", defaultLang = "en-IN" }) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const [status, setStatus] = useState("idle"); // idle | speaking | paused
  const [rate, setRate] = useState(1);
  const [lang, setLang] = useState(defaultLang);
  const [voices, setVoices] = useState([]);
  const queueRef = useRef([]);
  const indexRef = useRef(0);
  const cancelledRef = useRef(false);

  // Voices load karo
  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [supported]);

  // Page chhodte waqt awaaz band
  useEffect(() => {
    return () => supported && window.speechSynthesis.cancel();
  }, [supported]);

  const pickVoice = () => {
    const prefix = lang.split("-")[0];
    return (
      voices.find((v) => v.lang === lang) ||
      voices.find((v) => v.lang.startsWith(prefix)) ||
      null
    );
  };

  const speakNext = () => {
    if (cancelledRef.current) return;
    if (indexRef.current >= queueRef.current.length) {
      setStatus("idle");
      return;
    }
    const u = new SpeechSynthesisUtterance(queueRef.current[indexRef.current]);
    u.lang = lang;
    u.rate = rate;
    const voice = pickVoice();
    if (voice) u.voice = voice;
    u.onend = () => {
      indexRef.current += 1;
      speakNext();
    };
    u.onerror = (e) => {
      if (e.error !== "canceled" && e.error !== "interrupted") setStatus("idle");
    };
    window.speechSynthesis.speak(u);
  };

  const start = () => {
    const text = getPageText(targetSelector);
    if (!text) return;
    window.speechSynthesis.cancel();
    cancelledRef.current = false;
    queueRef.current = splitIntoChunks(text);
    indexRef.current = 0;
    setStatus("speaking");
    speakNext();
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setStatus("paused");
  };

  const resume = () => {
    window.speechSynthesis.resume();
    setStatus("speaking");
  };

  const stop = () => {
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setStatus("idle");
  };

  if (!supported) return null;

  return (
    <div data-no-speech style={styles.bar} role="region" aria-label="Read aloud controls">
      {status === "idle" && (
        <button style={styles.primary} onClick={start}>
          Listen
        </button>
      )}
      {status === "speaking" && (
        <button style={styles.primary} onClick={pause}>
          Pause
        </button>
      )}
      {status === "paused" && (
        <button style={styles.primary} onClick={resume}>
          Resume
        </button>
      )}
      {status !== "idle" && (
        <button style={styles.secondary} onClick={stop}>
          Stop
        </button>
      )}

      <select
        style={styles.select}
        value={lang}
        onChange={(e) => {
          setLang(e.target.value);
          if (status !== "idle") stop();
        }}
        aria-label="Language"
      >
        <option value="en-IN">English (India)</option>
        <option value="en-US">English (US)</option>
        <option value="hi-IN">हिन्दी</option>
      </select>

      <label style={styles.label}>
        Speed {rate.toFixed(1)}x
        <input
          type="range"
          min="0.6"
          max="1.6"
          step="0.1"
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
        />
      </label>
    </div>
  );
}

const styles = {
  bar: {    
    position: "fixed",
    right: 16,
    bottom: 16,
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    maxWidth: "calc(100vw - 32px)",
    padding: "10px 12px",
    background: "#ffffff",
    color: "#1a1a1a",
    border: "1px solid #d6d6d6",
    borderRadius: 10,
    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
    font: "14px system-ui, sans-serif",
  },
  primary: {
    padding: "8px 14px",
    border: "none",
    borderRadius: 8,
    background: "#1f4fd8",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
  },
  secondary: {
    padding: "8px 14px",
    border: "1px solid #bbb",
    borderRadius: 8,
    background: "#fff",
    color: "#1a1a1a",
    cursor: "pointer",
  },
  select: { padding: "6px 8px", borderRadius: 8, border: "1px solid #bbb" },
  label: { display: "flex", flexDirection: "column", fontSize: 12, gap: 2 },
};
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Mic, MicOff, Loader2, TrendingUp, Award, Target, DollarSign, Zap, BarChart3 } from "lucide-react";

// ============ EXPRESSION PRESETS ============
const EXPRESSIONS = {
  neutral: {
    browL: { rotate: 0, y: 0 },
    browR: { rotate: 0, y: 0 },
    lidL: { sy: 1 },
    lidR: { sy: 1 },
    pupilL: { x: 0, y: 0 },
    pupilR: { x: 0, y: 0 },
    mouth: "M 195 330 Q 250 338 305 330",
    handL: { rotate: 0, y: 0 },
    handR: { rotate: 0, y: 0 },
    head: { rotate: 0 },
  },
  impressed: {
    browL: { rotate: -12, y: -8 },
    browR: { rotate: 12, y: -8 },
    lidL: { sy: 0.7 },
    lidR: { sy: 0.7 },
    pupilL: { x: 0, y: -2 },
    pupilR: { x: 0, y: -2 },
    mouth: "M 195 332 Q 250 322 305 332",
    handL: { rotate: -5, y: -4 },
    handR: { rotate: 0, y: 0 },
    head: { rotate: -1 },
  },
  skeptical: {
    browL: { rotate: -20, y: -4 },
    browR: { rotate: 25, y: 6 },
    lidL: { sy: 0.5 },
    lidR: { sy: 0.6 },
    pupilL: { x: 4, y: 0 },
    pupilR: { x: 4, y: 0 },
    mouth: "M 195 335 Q 250 328 305 338",
    handL: { rotate: 0, y: 0 },
    handR: { rotate: -8, y: -6 },
    head: { rotate: 2 },
  },
  confused: {
    browL: { rotate: 18, y: -6 },
    browR: { rotate: -8, y: 2 },
    lidL: { sy: 0.9 },
    lidR: { sy: 0.7 },
    pupilL: { x: -3, y: -1 },
    pupilR: { x: 3, y: 1 },
    mouth: "M 195 335 Q 230 338 260 332 Q 280 342 305 336",
    handL: { rotate: 0, y: 0 },
    handR: { rotate: 0, y: 0 },
    head: { rotate: -3 },
  },
  bored: {
    browL: { rotate: 8, y: 6 },
    browR: { rotate: -8, y: 6 },
    lidL: { sy: 0.4 },
    lidR: { sy: 0.4 },
    pupilL: { x: -6, y: 4 },
    pupilR: { x: -6, y: 4 },
    mouth: "M 195 340 Q 250 342 305 340",
    handL: { rotate: 8, y: 4 },
    handR: { rotate: 0, y: 0 },
    head: { rotate: 4 },
  },
  excited: {
    browL: { rotate: -18, y: -12 },
    browR: { rotate: 18, y: -12 },
    lidL: { sy: 1.2 },
    lidR: { sy: 1.2 },
    pupilL: { x: 0, y: 0 },
    pupilR: { x: 0, y: 0 },
    mouth: "M 185 328 Q 250 360 315 328",
    handL: { rotate: -10, y: -8 },
    handR: { rotate: 10, y: -8 },
    head: { rotate: 0 },
  },
  shocked: {
    browL: { rotate: -20, y: -16 },
    browR: { rotate: 20, y: -16 },
    lidL: { sy: 1.3 },
    lidR: { sy: 1.3 },
    pupilL: { x: 0, y: 0 },
    pupilR: { x: 0, y: 0 },
    mouth: "M 220 325 Q 250 370 280 325 Q 250 345 220 325",
    handL: { rotate: -14, y: -10 },
    handR: { rotate: 14, y: -10 },
    head: { rotate: 0 },
  },
  disapproving: {
    browL: { rotate: 28, y: -2 },
    browR: { rotate: -28, y: -2 },
    lidL: { sy: 0.6 },
    lidR: { sy: 0.6 },
    pupilL: { x: 0, y: 2 },
    pupilR: { x: 0, y: 2 },
    mouth: "M 195 340 Q 250 350 305 340",
    handL: { rotate: 0, y: 0 },
    handR: { rotate: -18, y: -14 },
    head: { rotate: 1 },
  },
  focused: {
    browL: { rotate: -6, y: -2 },
    browR: { rotate: 6, y: -2 },
    lidL: { sy: 0.75 },
    lidR: { sy: 0.75 },
    pupilL: { x: 0, y: 0 },
    pupilR: { x: 0, y: 0 },
    mouth: "M 200 332 Q 250 330 300 332",
    handL: { rotate: -3, y: -2 },
    handR: { rotate: 3, y: -2 },
    head: { rotate: 0 },
  },
};

// ============ SHARK SVG COMPONENT ============
function Shark({ expression = "neutral", blink = false, breathPhase = 0, microDrift = { x: 0, y: 0 } }) {
  const e = EXPRESSIONS[expression] || EXPRESSIONS.neutral;
  const trans = "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

  const breathY = Math.sin(breathPhase) * 1.5;
  const breathScale = 1 + Math.sin(breathPhase) * 0.01;

  return (
    <svg viewBox="0 0 500 600" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        {/* Spotlight background */}
        <radialGradient id="spotlight" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#f5b06a" stopOpacity="0.55" />
          <stop offset="40%" stopColor="#c97d3a" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0a0a15" stopOpacity="0" />
        </radialGradient>

        {/* Shark skin gradient */}
        <radialGradient id="sharkSkin" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#8aa5bd" />
          <stop offset="50%" stopColor="#5d7a94" />
          <stop offset="100%" stopColor="#344558" />
        </radialGradient>
        <linearGradient id="sharkBelly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9d7e3" />
          <stop offset="100%" stopColor="#8fa0b2" />
        </linearGradient>

        {/* Suit gradient */}
        <linearGradient id="suitGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2238" />
          <stop offset="100%" stopColor="#0a0f1e" />
        </linearGradient>
        <pattern id="pinstripe" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(0)">
          <rect width="8" height="8" fill="url(#suitGrad)" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="#3d4a68" strokeWidth="0.4" opacity="0.6" />
        </pattern>

        {/* Shirt */}
        <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d4dae0" />
        </linearGradient>

        {/* Tie */}
        <linearGradient id="tieGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9202d" />
          <stop offset="50%" stopColor="#9a1520" />
          <stop offset="100%" stopColor="#6e0e18" />
        </linearGradient>

        {/* Desk wood */}
        <linearGradient id="deskGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a3a20" />
          <stop offset="100%" stopColor="#2a1a0c" />
        </linearGradient>
        <pattern id="woodGrain" patternUnits="userSpaceOnUse" width="60" height="12">
          <rect width="60" height="12" fill="url(#deskGrad)" />
          <path d="M0 6 Q 15 3 30 6 T 60 6" stroke="#3d2614" strokeWidth="0.5" fill="none" opacity="0.6" />
          <path d="M0 2 Q 20 4 40 2 T 60 3" stroke="#6b4526" strokeWidth="0.3" fill="none" opacity="0.4" />
        </pattern>

        {/* Eye */}
        <radialGradient id="eyeWhite" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d9e0e6" />
        </radialGradient>
        <radialGradient id="iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4a7a2a" />
          <stop offset="70%" stopColor="#2a4a1a" />
          <stop offset="100%" stopColor="#0f1e08" />
        </radialGradient>

        {/* Shadows */}
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
          <feOffset dx="0" dy="4" result="off" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.5" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="headShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
          <feOffset dx="0" dy="6" result="off" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.6" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Teeth gradient */}
        <linearGradient id="teethGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c5ccd2" />
        </linearGradient>
      </defs>

      {/* Spotlight background */}
      <rect width="500" height="600" fill="#0a0a15" />
      <ellipse cx="250" cy="220" rx="380" ry="320" fill="url(#spotlight)" />

      {/* Desk */}
      <g filter="url(#softShadow)">
        <rect x="20" y="500" width="460" height="100" fill="url(#woodGrain)" rx="4" />
        <rect x="20" y="500" width="460" height="6" fill="#7a5030" opacity="0.6" />
        {/* Cufflinks highlights on desk edge */}
      </g>

      {/* Suit body */}
      <g filter="url(#softShadow)" style={{ transform: `translateY(${breathY}px) scaleY(${breathScale})`, transformOrigin: "250px 500px", transition: "transform 0.5s ease-out" }}>
        {/* Jacket silhouette */}
        <path
          d="M 90 500 L 120 380 Q 150 340 200 340 L 300 340 Q 350 340 380 380 L 410 500 Z"
          fill="url(#pinstripe)"
        />
        {/* Shirt triangle */}
        <path d="M 210 340 L 250 420 L 290 340 Z" fill="url(#shirtGrad)" />
        {/* Shirt collar */}
        <path d="M 215 338 L 250 370 L 210 360 Z" fill="#e8edf1" stroke="#a8b0b8" strokeWidth="0.5" />
        <path d="M 285 338 L 250 370 L 290 360 Z" fill="#e8edf1" stroke="#a8b0b8" strokeWidth="0.5" />
        {/* Tie knot */}
        <path d="M 238 360 L 262 360 L 268 378 L 232 378 Z" fill="url(#tieGrad)" />
        {/* Tie body */}
        <path d="M 232 378 L 268 378 L 275 490 L 250 510 L 225 490 Z" fill="url(#tieGrad)" />
        <path d="M 232 378 L 268 378 L 270 400 L 230 400 Z" fill="#000" opacity="0.15" />
        {/* Lapels */}
        <path d="M 180 345 L 215 340 L 240 400 L 200 480 L 150 450 Z" fill="url(#pinstripe)" stroke="#0a0f1e" strokeWidth="1" />
        <path d="M 320 345 L 285 340 L 260 400 L 300 480 L 350 450 Z" fill="url(#pinstripe)" stroke="#0a0f1e" strokeWidth="1" />
        {/* Pocket square hint */}
        <rect x="325" y="430" width="22" height="10" fill="#c9202d" opacity="0.8" />
      </g>

      {/* Left Hand */}
      <g
        id="handL"
        style={{
          transform: `rotate(${e.handL.rotate}deg) translateY(${e.handL.y}px)`,
          transformOrigin: "130px 510px",
          transition: trans,
        }}
      >
        <ellipse cx="115" cy="515" rx="38" ry="22" fill="url(#sharkSkin)" filter="url(#softShadow)" />
        {/* Cufflink */}
        <circle cx="145" cy="505" r="4" fill="#d4af37" stroke="#8a6f1e" strokeWidth="0.5" />
        <circle cx="145" cy="505" r="1.5" fill="#fff6c0" />
        {/* Finger lines */}
        <path d="M 90 515 Q 85 520 88 528" stroke="#344558" strokeWidth="1" fill="none" />
        <path d="M 100 520 Q 95 528 98 535" stroke="#344558" strokeWidth="1" fill="none" />
      </g>

      {/* Right Hand */}
      <g
        id="handR"
        style={{
          transform: `rotate(${e.handR.rotate}deg) translateY(${e.handR.y}px)`,
          transformOrigin: "370px 510px",
          transition: trans,
        }}
      >
        <ellipse cx="385" cy="515" rx="38" ry="22" fill="url(#sharkSkin)" filter="url(#softShadow)" />
        <circle cx="355" cy="505" r="4" fill="#d4af37" stroke="#8a6f1e" strokeWidth="0.5" />
        <circle cx="355" cy="505" r="1.5" fill="#fff6c0" />
        <path d="M 410 515 Q 415 520 412 528" stroke="#344558" strokeWidth="1" fill="none" />
        <path d="M 400 520 Q 405 528 402 535" stroke="#344558" strokeWidth="1" fill="none" />
      </g>

      {/* Head group */}
      <g
        id="head"
        style={{
          transform: `rotate(${e.head.rotate}deg) translate(${microDrift.x}px, ${microDrift.y + breathY * 0.5}px)`,
          transformOrigin: "250px 280px",
          transition: trans,
        }}
      >
        {/* Dorsal fin peeking */}
        <path
          d="M 250 90 L 230 50 L 275 60 L 270 95 Z"
          fill="url(#sharkSkin)"
          filter="url(#headShadow)"
        />
        <path d="M 250 90 L 230 50 L 275 60" stroke="#1f2d3e" strokeWidth="1" fill="none" />

        {/* Head main shape - elongated shark snout */}
        <g filter="url(#headShadow)">
          <path
            d="M 250 100
               C 180 100, 130 150, 130 220
               C 130 285, 165 340, 250 350
               C 335 340, 370 285, 370 220
               C 370 150, 320 100, 250 100 Z"
            fill="url(#sharkSkin)"
          />
          {/* Belly/chin lighter area */}
          <ellipse cx="250" cy="320" rx="85" ry="38" fill="url(#sharkBelly)" opacity="0.85" />
          {/* Jaw line */}
          <path d="M 175 285 Q 250 330 325 285" stroke="#2a3a4a" strokeWidth="1.2" fill="none" opacity="0.5" />
        </g>

        {/* Gill slits */}
        <g opacity="0.7">
          <path d="M 155 250 Q 160 255 158 270" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 168 258 Q 173 263 171 278" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 181 263 Q 186 268 184 283" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 345 250 Q 340 255 342 270" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 332 258 Q 327 263 329 278" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 319 263 Q 314 268 316 283" stroke="#1f2d3e" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        {/* ==== EYES ==== */}
        {/* Left eye socket shadow */}
        <ellipse cx="205" cy="218" rx="32" ry="26" fill="#2a3a4a" opacity="0.4" />
        <ellipse cx="295" cy="218" rx="32" ry="26" fill="#2a3a4a" opacity="0.4" />

        {/* Left eye white */}
        <g id="eyeL">
          <ellipse cx="205" cy="220" rx="26" ry="22" fill="url(#eyeWhite)" stroke="#1f2d3e" strokeWidth="1.5" />
          <g
            id="pupilL"
            style={{
              transform: `translate(${e.pupilL.x}px, ${e.pupilL.y}px)`,
              transition: trans,
            }}
          >
            <circle cx="205" cy="220" r="11" fill="url(#iris)" />
            <circle cx="205" cy="220" r="5" fill="#000" />
            <circle cx="202" cy="217" r="2.2" fill="#fff" opacity="0.9" />
          </g>
          {/* Eyelid */}
          <g
            id="lidL"
            style={{
              transform: `scaleY(${blink ? 0.05 : e.lidL.sy})`,
              transformOrigin: "205px 220px",
              transition: blink ? "transform 0.12s ease" : trans,
            }}
          >
            <path
              d="M 179 220 Q 205 198 231 220 Q 205 242 179 220 Z"
              fill="url(#sharkSkin)"
              opacity="0"
            />
            {/* Upper lid fold - comes down from top */}
            <path
              d="M 179 220 Q 205 196 231 220 L 231 210 Q 205 188 179 210 Z"
              fill="#3d5062"
              opacity="0.9"
            />
          </g>
        </g>

        {/* Right eye */}
        <g id="eyeR">
          <ellipse cx="295" cy="220" rx="26" ry="22" fill="url(#eyeWhite)" stroke="#1f2d3e" strokeWidth="1.5" />
          <g
            id="pupilR"
            style={{
              transform: `translate(${e.pupilR.x}px, ${e.pupilR.y}px)`,
              transition: trans,
            }}
          >
            <circle cx="295" cy="220" r="11" fill="url(#iris)" />
            <circle cx="295" cy="220" r="5" fill="#000" />
            <circle cx="292" cy="217" r="2.2" fill="#fff" opacity="0.9" />
          </g>
          <g
            id="lidR"
            style={{
              transform: `scaleY(${blink ? 0.05 : e.lidR.sy})`,
              transformOrigin: "295px 220px",
              transition: blink ? "transform 0.12s ease" : trans,
            }}
          >
            <path
              d="M 269 220 Q 295 196 321 220 L 321 210 Q 295 188 269 210 Z"
              fill="#3d5062"
              opacity="0.9"
            />
          </g>
        </g>

        {/* ==== EYEBROWS ==== */}
        <g
          id="browL"
          style={{
            transform: `rotate(${e.browL.rotate}deg) translateY(${e.browL.y}px)`,
            transformOrigin: "225px 188px",
            transition: trans,
          }}
        >
          <path
            d="M 178 190 Q 205 175 232 188 L 230 194 Q 205 183 180 196 Z"
            fill="#1a2530"
          />
        </g>
        <g
          id="browR"
          style={{
            transform: `rotate(${e.browR.rotate}deg) translateY(${e.browR.y}px)`,
            transformOrigin: "275px 188px",
            transition: trans,
          }}
        >
          <path
            d="M 268 188 Q 295 175 322 190 L 320 196 Q 295 183 270 194 Z"
            fill="#1a2530"
          />
        </g>

        {/* Nostrils */}
        <ellipse cx="235" cy="290" rx="3" ry="1.8" fill="#1a2530" />
        <ellipse cx="265" cy="290" rx="3" ry="1.8" fill="#1a2530" />

        {/* ==== MOUTH ==== */}
        <g id="mouth">
          <path
            d={e.mouth}
            stroke="#1a2530"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
            style={{ transition: "d 0.4s ease-in-out" }}
          />
          {/* Teeth shown on open-mouth expressions */}
          {(expression === "shocked" || expression === "excited") && (
            <g>
              <polygon points="215,336 220,352 225,336" fill="url(#teethGrad)" stroke="#8a9098" strokeWidth="0.3" />
              <polygon points="230,336 235,354 240,336" fill="url(#teethGrad)" stroke="#8a9098" strokeWidth="0.3" />
              <polygon points="245,336 250,356 255,336" fill="url(#teethGrad)" stroke="#8a9098" strokeWidth="0.3" />
              <polygon points="260,336 265,354 270,336" fill="url(#teethGrad)" stroke="#8a9098" strokeWidth="0.3" />
              <polygon points="275,336 280,352 285,336" fill="url(#teethGrad)" stroke="#8a9098" strokeWidth="0.3" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

// ============ HEURISTICS ============
const FILLERS = ["um", "uh", "like", "basically", "literally", "you know"];
const CONFIDENT = ["revolutionary", "game-changer", "game changer", "disrupt", "proven", "unprecedented", "industry-leading", "best-in-class"];
const ASK_WORDS = ["looking for", "seeking", "investment", "invest", "valuation", "equity", "for a"];
const QUESTION_WORDS = ["?", "how do", "what if", "do you", "can you"];

function detectExpression(text, wordRate, silenceMs) {
  const lower = text.toLowerCase();
  if (silenceMs > 2200) return "bored";
  if (/\$\d|\d+%|\d{3,}/.test(text)) return "impressed";
  if (ASK_WORDS.some((w) => lower.includes(w))) return "focused";
  if (CONFIDENT.some((w) => lower.includes(w))) return Math.random() > 0.5 ? "skeptical" : "excited";
  if (QUESTION_WORDS.some((w) => lower.includes(w))) return "confused";
  if (FILLERS.some((w) => new RegExp(`\\b${w}\\b`).test(lower))) return Math.random() > 0.5 ? "skeptical" : "bored";
  if (wordRate > 3.5) return "confused";
  const gentle = ["neutral", "neutral", "focused", "impressed"];
  return gentle[Math.floor(Math.random() * gentle.length)];
}

// ============ MAIN APP ============
export default function SharkTankPitchAnalyzer() {
  const [expression, setExpression] = useState("neutral");
  const [blink, setBlink] = useState(false);
  const [breathPhase, setBreathPhase] = useState(0);
  const [drift, setDrift] = useState({ x: 0, y: 0 });
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [timer, setTimer] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [scorecard, setScorecard] = useState(null);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const expressionTimerRef = useRef(null);
  const lastSpeechRef = useRef(Date.now());
  const lastExpressionChangeRef = useRef(Date.now());
  const wordCountRef = useRef(0);
  const speechStartRef = useRef(null);

  // Breathing
  useEffect(() => {
    let raf;
    let t0 = performance.now();
    const loop = (t) => {
      setBreathPhase(((t - t0) / 1000) * (Math.PI * 2) / 4);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Blinking
  useEffect(() => {
    let timeoutId;
    const scheduleBlink = () => {
      const delay = 3000 + Math.random() * 3000;
      timeoutId = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Micro eye drift
  useEffect(() => {
    let timeoutId;
    const schedule = () => {
      timeoutId = setTimeout(() => {
        setDrift({
          x: (Math.random() - 0.5) * 3,
          y: (Math.random() - 0.5) * 2,
        });
        schedule();
      }, 2000 + Math.random() * 2000);
    };
    schedule();
    return () => clearTimeout(timeoutId);
  }, []);

  // Reaction loop during listening
  useEffect(() => {
    if (!listening) return;
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastExpressionChangeRef.current < 2200) return;
      const silenceMs = now - lastSpeechRef.current;
      const elapsed = (now - speechStartRef.current) / 1000;
      const wordRate = elapsed > 0 ? wordCountRef.current / elapsed : 0;
      const text = (transcript + " " + interim).slice(-200);
      const next = detectExpression(text, wordRate, silenceMs);
      setExpression(next);
      lastExpressionChangeRef.current = now;
    }, 900);
    return () => clearInterval(interval);
  }, [listening, transcript, interim]);

  const startPitch = useCallback(() => {
    setError("");
    setScorecard(null);
    setTranscript("");
    setInterim("");
    setTimer(0);
    wordCountRef.current = 0;
    speechStartRef.current = Date.now();
    lastSpeechRef.current = Date.now();
    lastExpressionChangeRef.current = Date.now();

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (ev) => {
      let finalText = "";
      let interimText = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interimText += r[0].transcript;
      }
      if (finalText) {
        setTranscript((t) => {
          const nt = t + finalText;
          wordCountRef.current = nt.trim().split(/\s+/).length;
          return nt;
        });
      }
      setInterim(interimText);
      lastSpeechRef.current = Date.now();
    };

    rec.onerror = (e) => {
      if (e.error !== "no-speech") setError("Mic error: " + e.error);
    };

    rec.onend = () => {
      // Auto-restart if still listening flag (handled in stopPitch)
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
      setExpression("focused");

      timerRef.current = setInterval(() => {
        setTimer((t) => {
          if (t + 1 >= 60) {
            stopPitchRef.current();
            return 60;
          }
          return t + 1;
        });
      }, 1000);
    } catch (err) {
      setError("Could not start mic: " + err.message);
    }
  }, []);

  const stopPitchRef = useRef();

  const stopPitch = useCallback(async () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setListening(false);

    const fullTranscript = (transcript + " " + interim).trim();
    if (!fullTranscript || fullTranscript.length < 10) {
      setError("Pitch too short. Give it another shot!");
      setExpression("disapproving");
      return;
    }

    setAnalyzing(true);
    setExpression("focused");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          system:
            "You are a ruthless but fair Shark Tank investor. Analyze this elevator pitch. Return ONLY a JSON object with: hook_score (1-10), clarity_score (1-10), market_score (1-10), ask_score (1-10), confidence_score (1-10), overall_score (1-10), roast (string — 2-3 sentence brutally honest hot take in character as the shark), advice (string — 2-3 sentence constructive feedback), verdict (string — one of: 'IM_IN', 'IM_OUT', 'MAKE_ME_AN_OFFER'). Respond with ONLY valid JSON, no markdown, no prose.",
          messages: [{ role: "user", content: `My elevator pitch:\n\n"${fullTranscript}"` }],
        }),
      });
      const data = await res.json();
      const text = data?.content?.[0]?.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");
      const parsed = JSON.parse(jsonMatch[0]);
      setScorecard(parsed);

      if (parsed.verdict === "IM_IN") setExpression("excited");
      else if (parsed.verdict === "IM_OUT") setExpression("disapproving");
      else setExpression("skeptical");
    } catch (err) {
      setError("Analysis failed: " + err.message);
      setExpression("confused");
    } finally {
      setAnalyzing(false);
    }
  }, [transcript, interim]);

  stopPitchRef.current = stopPitch;

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch {} }
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#05050c] via-[#0a0a18] to-[#000] text-white overflow-x-hidden">
      {/* Title */}
      <header className="pt-6 pb-3 text-center px-4">
        <h1
          className="text-3xl md:text-5xl font-black tracking-wider"
          style={{
            background: "linear-gradient(180deg, #fff6c0 0%, #d4af37 40%, #8a6f1e 70%, #d4af37 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "0 2px 20px rgba(212,175,55,0.3)",
            letterSpacing: "0.15em",
          }}
        >
          SHARK TANK
        </h1>
        <p className="text-sm md:text-base tracking-[0.3em] text-amber-200/70 font-semibold mt-1">PITCH ANALYZER</p>
      </header>

      {/* Shark stage */}
      <div className="relative w-full flex items-center justify-center" style={{ height: "60vh", minHeight: 420 }}>
        <div className="w-full max-w-2xl h-full">
          <Shark
            expression={expression}
            blink={blink}
            breathPhase={breathPhase}
            microDrift={drift}
          />
        </div>

        {listening && <CountdownTimer seconds={Math.max(0, 60 - timer)} />}

        {/* Speech bubble for roast */}
        {scorecard && (
          <div className="absolute top-6 right-4 md:right-12 max-w-xs bg-white text-gray-900 rounded-2xl rounded-bl-none p-4 shadow-2xl animate-[slideIn_0.6s_ease-out]">
            <div className="text-xs font-bold text-red-600 mb-1">🦈 THE SHARK SAYS</div>
            <p className="text-sm italic">"{scorecard.roast}"</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="px-4 pb-8 max-w-3xl mx-auto">
        {!listening && !analyzing && !scorecard && (
          <button
            onClick={startPitch}
            className="w-full py-5 rounded-full bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 text-white font-black text-xl tracking-wider shadow-[0_0_40px_rgba(239,68,68,0.6)] hover:shadow-[0_0_60px_rgba(239,68,68,0.8)] border-4 border-red-300/50 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            <Mic className="w-6 h-6" />
            START YOUR PITCH
          </button>
        )}

        {listening && (
          <button
            onClick={stopPitch}
            className="w-full py-5 rounded-full bg-gradient-to-b from-gray-700 to-gray-900 hover:from-gray-600 text-white font-black text-xl tracking-wider shadow-lg border-4 border-gray-500/50 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            <MicOff className="w-6 h-6" />
            END PITCH
          </button>
        )}

        {analyzing && (
          <div className="w-full py-5 rounded-full bg-amber-600/20 border-2 border-amber-500/40 text-amber-200 font-bold text-lg flex items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin" />
            The shark is deliberating...
          </div>
        )}

        {scorecard && (
          <button
            onClick={() => { setScorecard(null); setTranscript(""); setInterim(""); setTimer(0); setExpression("neutral"); }}
            className="w-full py-4 rounded-full bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 text-white font-bold text-lg tracking-wider shadow-lg transition-all active:scale-95"
          >
            PITCH AGAIN
          </button>
        )}

        {/* Transcript */}
        {(transcript || interim) && (
          <div className="mt-5 bg-white/5 backdrop-blur rounded-2xl p-4 border border-white/10">
            <div className="text-xs text-amber-300/70 font-bold tracking-wider mb-2">TRANSCRIPT</div>
            <p className="text-sm md:text-base leading-relaxed">
              {transcript}
              <span className="text-white/50 italic">{interim}</span>
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-900/40 border border-red-500/50 rounded-xl p-3 text-sm text-red-200">
            {error}
          </div>
        )}
      </div>

      {/* Scorecard */}
      {scorecard && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-[#0f0f1e]/95 to-black/98 backdrop-blur-xl border-t-2 border-amber-500/40 p-4 md:p-6 shadow-[0_-10px_40px_rgba(212,175,55,0.3)] animate-[slideUp_0.7s_cubic-bezier(0.22,1,0.36,1)] z-20 max-h-[70vh] overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Award className="w-7 h-7 text-amber-400" />
                <h2 className="text-xl md:text-2xl font-black tracking-wider">SCORECARD</h2>
              </div>
              <VerdictBadge verdict={scorecard.verdict} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              <ScoreBar label="Hook" score={scorecard.hook_score} icon={Zap} />
              <ScoreBar label="Clarity" score={scorecard.clarity_score} icon={Target} />
              <ScoreBar label="Market" score={scorecard.market_score} icon={TrendingUp} />
              <ScoreBar label="Ask" score={scorecard.ask_score} icon={DollarSign} />
              <ScoreBar label="Confidence" score={scorecard.confidence_score} icon={BarChart3} />
              <ScoreBar label="Overall" score={scorecard.overall_score} icon={Award} highlight />
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 md:p-4">
              <div className="text-xs font-bold text-amber-400 tracking-wider mb-1">💡 SHARK ADVICE</div>
              <p className="text-sm md:text-base text-white/90">{scorecard.advice}</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateX(30px) scale(0.9); opacity: 0; }
          to { transform: translateX(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function ScoreBar({ label, score, icon: Icon, highlight }) {
  const [filled, setFilled] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setFilled(score), 100);
    return () => clearTimeout(t);
  }, [score]);
  const pct = (filled / 10) * 100;
  const color = score >= 8 ? "from-green-400 to-emerald-600" : score >= 5 ? "from-amber-400 to-orange-600" : "from-red-400 to-red-700";
  return (
    <div className={`rounded-xl p-3 border ${highlight ? "bg-amber-500/20 border-amber-500/50" : "bg-white/5 border-white/10"}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-amber-300" />
          <span className="text-xs font-bold tracking-wider uppercase text-white/80">{label}</span>
        </div>
        <span className="text-lg font-black tabular-nums">{score}<span className="text-xs text-white/50">/10</span></span>
      </div>
      <div className="h-2 rounded-full bg-black/40 overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out rounded-full`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function CountdownTimer({ seconds }) {
  const danger = seconds <= 10;
  const warning = seconds <= 20;
  const color = danger ? "text-red-500" : warning ? "text-amber-400" : "text-white";
  const bgColor = danger ? "bg-red-600" : warning ? "bg-amber-600" : "bg-red-600/90";
  const pulseSpeed = danger ? "0.4s" : warning ? "0.8s" : "1.5s";
  const shake = seconds <= 5 && seconds > 0;
  const scale = danger ? 1 + (10 - seconds) * 0.04 : 1;

  return (
    <div
      className={`absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 ${bgColor} px-5 py-3 rounded-2xl shadow-2xl border-2 ${danger ? "border-red-300" : "border-white/30"}`}
      style={{
        transform: `translateX(-50%) scale(${scale}) ${shake ? `translate(${(Math.random() - 0.5) * 4}px, ${(Math.random() - 0.5) * 4}px)` : ""}`,
        boxShadow: danger ? "0 0 40px rgba(239,68,68,0.9), 0 0 80px rgba(239,68,68,0.5)" : "0 0 20px rgba(0,0,0,0.5)",
        transition: "transform 0.1s ease-out",
        animation: `pulseTimer ${pulseSpeed} ease-in-out infinite`,
      }}
    >
      <span
        className="w-3 h-3 rounded-full bg-white"
        style={{ animation: `blinkDot ${pulseSpeed} ease-in-out infinite` }}
      />
      <span className="text-xs font-bold tracking-[0.3em] text-white/80">LIVE</span>
      <span className={`text-4xl md:text-5xl font-black tabular-nums ${color} drop-shadow-lg`} style={{ textShadow: danger ? "0 0 20px #ef4444" : "none" }}>
        {String(seconds).padStart(2, "0")}
      </span>
      <span className="text-xs font-bold text-white/80">SEC</span>
      <style>{`
        @keyframes pulseTimer {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.3); }
        }
        @keyframes blinkDot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}

function VerdictBadge({ verdict }) {
  const cfg = {
    IM_IN: { text: "I'M IN!", cls: "bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.6)]" },
    IM_OUT: { text: "I'M OUT", cls: "bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.6)]" },
    MAKE_ME_AN_OFFER: { text: "MAKE ME AN OFFER", cls: "bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.6)]" },
  }[verdict] || { text: verdict, cls: "bg-gray-600 text-white" };
  return (
    <div className={`px-3 md:px-4 py-1.5 rounded-full font-black text-xs md:text-sm tracking-wider ${cfg.cls}`}>
      {cfg.text}
    </div>
  );
}

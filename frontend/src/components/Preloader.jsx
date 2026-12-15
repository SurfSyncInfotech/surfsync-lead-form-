import React, { useContext, useEffect } from 'react';
import { Lang, useT } from '../i18n.js';
import { motion } from 'framer-motion';
import { LuArrowRight, LuGlobe, LuSmartphone, LuMic, LuCalendarDays, LuListChecks } from 'react-icons/lu';

const SHOW_MS = 4500;
const STEPS = [
  [LuListChecks, 'Answer a few easy questions'],
  [LuMic, 'Speak or type your idea'],
  [LuCalendarDays, 'Pick a time for our call'],
];
const up = (delay) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: delay * 0.45, duration: 0.4, ease: 'easeOut' } });

function Girl() {
  return (
    <svg className="girl" viewBox="0 0 240 260" role="img" aria-label="A smiling girl waving hello">
      <defs>
        <linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffab2e" /><stop offset="1" stopColor="#f07d00" /></linearGradient>
        <linearGradient id="g-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a2f28" /><stop offset="1" stopColor="#1f1210" /></linearGradient>
        <linearGradient id="g-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd3b3" /><stop offset="1" stopColor="#f3b48d" /></linearGradient>
        <clipPath id="g-clip"><path d="M0 0h240v150a120 110 0 0 1-240 0z" /></clipPath>
      </defs>
      <circle cx="120" cy="150" r="108" fill="#ffedd0" />
      <circle cx="120" cy="150" r="86" fill="#ffe2ad" opacity=".6" />
      <g clipPath="url(#g-clip)">
        {/* hair behind */}
        <path d="M62 112c0-46 25-72 60-72s60 28 58 74c-1 28 6 48 18 62-14 14-38 14-48 0H92c-12 14-36 14-48 0 14-14 19-38 18-64z" fill="url(#g-hair)" />
        {/* shoulders */}
        <path d="M46 262c2-52 30-80 74-80s72 28 74 80z" fill="url(#g-top)" />
        <rect x="107" y="150" width="26" height="40" rx="12" fill="#eaa57d" />
        <path d="M98 184q22 30 44 0l-8-5h-28z" fill="#fff" />
        <path d="M98 184l-8 6 22 34 4-18zM142 184l8 6-22 34-4-18z" fill="#14213d" />
      </g>
      {/* face */}
      <ellipse cx="79" cy="116" rx="7" ry="10" fill="#f3b48d" /><ellipse cx="161" cy="116" rx="7" ry="10" fill="#f3b48d" />
      <path d="M80 106c0-28 17-46 40-46s40 18 40 46c0 32-20 54-40 54s-40-22-40-54z" fill="url(#g-skin)" />
      <path d="M76 112c-2-38 16-62 46-62 28 0 46 20 44 56-24-4-44-16-54-34-6 18-18 32-36 40z" fill="url(#g-hair)" />
      <path d="M96 62q20-12 44-2" stroke="#8a5f50" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
      <path d="M93 101q9-6 17-1M130 100q9-5 17 1" stroke="#3a231d" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g className="eyes">
        <ellipse cx="102" cy="113" rx="5" ry="6.5" fill="#2b1a16" /><ellipse cx="138" cy="113" rx="5" ry="6.5" fill="#2b1a16" />
        <circle cx="104" cy="110.5" r="1.8" fill="#fff" /><circle cx="140" cy="110.5" r="1.8" fill="#fff" />
      </g>
      <path d="M119 118q-3 10 3 11" stroke="#dc9570" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <ellipse cx="92" cy="130" rx="9" ry="6" fill="#ff8f85" opacity=".4" /><ellipse cx="148" cy="130" rx="9" ry="6" fill="#ff8f85" opacity=".4" />
      <path d="M103 135q17 22 34 0q-17 5-34 0z" fill="#a8323e" />
      <path d="M107 137q13 4 26 0l-3 4q-10 3-20 0z" fill="#fff" />
      <circle cx="79" cy="128" r="3.5" fill="#f59e0b" /><circle cx="161" cy="128" r="3.5" fill="#f59e0b" />
      {/* waving arm */}
      <g className="wave-arm">
        <path d="M172 228q34-6 36-66" stroke="url(#g-top)" strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M208 164v-20" stroke="#f3b48d" strokeWidth="15" strokeLinecap="round" />
        <path d="M198 134l-3-24M206 131l0-30M214 131l4-28M221 136l7-20" stroke="#ffcba8" strokeWidth="7.5" strokeLinecap="round" />
        <path d="M198 142l-13-10" stroke="#ffcba8" strokeWidth="8.5" strokeLinecap="round" />
        <ellipse cx="209" cy="139" rx="16" ry="15" fill="#ffcba8" />
      </g>
    </svg>
  );
}

export default function Preloader({ onDone }) {
  const lang = useContext(Lang);
  const t = useT();
  useEffect(() => { const t = setTimeout(onDone, SHOW_MS); return () => clearTimeout(t); }, []);
  return (
    <motion.div className="pre" onClick={onDone} exit={{ opacity: 0, y: '-100%' }} transition={{ duration: 0.5, ease: [0.77, 0, 0.18, 1] }}>
      <i className="pre-blob a" /><i className="pre-blob b" />
      <div className="pre-in">
        <motion.img {...up(0.1)} className="pre-logo" src="/logo.webp" alt="SurfSync Infotech" onError={(e) => { e.target.onerror = null; e.target.src = '/logo.png'; }} />

        <motion.div className="pre-art" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 170, damping: 16 }}>
          <motion.div className="pre-bubble" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8, type: 'spring', stiffness: 280, damping: 15 }}>{t('Hi there!')}</motion.div>
          <span className="pre-float f1"><LuGlobe /></span>
          <span className="pre-float f2"><LuSmartphone /></span>
          <Girl />
        </motion.div>

        <div className="pre-copy">
          <motion.h2 {...up(0.6)}>{lang === 'hi' ? <>हमारे <span className="grad">प्रोजेक्ट फ़ॉर्म</span> में आपका स्वागत है</> : <>Welcome to our <span className="grad" style={{ whiteSpace: 'nowrap' }}>project form</span></>}</motion.h2>
          <motion.p {...up(0.9)}>{t('Have an idea for a website or an app? Tell us about it, and our team will help you plan it.')}</motion.p>
          <ul>
            {STEPS.map(([Icon, text], i) => (
              <motion.li key={text} {...up(1.4 + i * 0.45)}><span><Icon /></span>{t(text)}</motion.li>
            ))}
          </ul>
          <motion.button {...up(2.8)} type="button" className="cta pre-go" onClick={onDone}>{t("Let's begin")} <LuArrowRight /></motion.button>
          <motion.small {...up(3.1)}>{t('Takes 2 minutes · Free · Confidential')}</motion.small>
        </div>
      </div>
      <div className="pre-bar"><motion.i initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: SHOW_MS / 1000, ease: 'linear' }} /></div>
    </motion.div>
  );
}

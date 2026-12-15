import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LuGlobe, LuSmartphone, LuMic, LuCalendarDays, LuListChecks, LuCheck } from 'react-icons/lu';
import { useT } from '../i18n.js';

const float = (y, duration) => ({ animate: { y: [0, y, 0] }, transition: { duration, repeat: Infinity, ease: 'easeInOut' } });
const EVERY_MS = 3500;

// What the phone screen shows, one after another
const SCREENS = [
  { icon: LuGlobe, tone: 'or', title: 'Book your website right now', items: ['Business website', 'Online store', 'Landing page'] },
  { icon: LuSmartphone, tone: 'blue', title: 'Book your app development with us', items: ['Android app', 'iOS app', 'Your app idea (MVP)'] },
  { icon: LuListChecks, tone: 'dark', title: 'How it works', items: ['Share your idea', 'Pick a call time', 'Get your plan and quote'], numbered: true },
];

// Fills the left margin on wide screens after the first page.
export default function LeftDecor() {
  const t = useT();
  const [n, setN] = useState(0);
  useEffect(() => { const t = setInterval(() => setN((i) => (i + 1) % SCREENS.length), EVERY_MS); return () => clearInterval(t); }, []);
  const s = SCREENS[n];
  const Icon = s.icon;
  return (
    <motion.div className="ldec" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
      <div className="ld-phone">
        <span className="ld-notch" />
        <AnimatePresence mode="wait">
          <motion.div key={n} className="ld-screen" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
            <span className={`ld-tile ${s.tone}`}><Icon /></span>
            <strong>{t(s.title)}</strong>
            <ul>
              {s.items.map((item, i) => (
                <motion.li key={item} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.3 }}>
                  <span>{s.numbered ? i + 1 : <LuCheck />}</span>{t(item)}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
        <span className="ld-dots">{SCREENS.map((x, i) => <i key={x.title} className={i === n ? 'on' : ''} />)}</span>
      </div>
      <motion.span className="ld-chip c-a" {...float(-9, 3.6)}><LuMic /></motion.span>
      <motion.span className="ld-chip c-b" {...float(9, 4)}><LuCalendarDays /></motion.span>
    </motion.div>
  );
}

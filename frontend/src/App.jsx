import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LuArrowRight, LuArrowLeft, LuCheck, LuLock, LuShieldCheck, LuClock, LuTarget, LuPlay, LuUser,
  LuMail, LuPhone, LuBadgeCheck, LuMessageSquareText, LuPhoneCall, LuFileText, LuExternalLink, LuGlobe, LuSmartphone, LuBot, LuCode, LuCloud, LuDatabase, LuCheck as LuOk, LuRocket,
} from 'react-icons/lu';
import { BUDGETS, TIMELINES, EXISTING, TYPES, EXISTING_TITLE, SERVICES, VIDEO_URL } from './config.js';
import { sendOtp, verifyOtp, submitLead, readUtm } from './api.js';

const slide = {
  initial: { opacity: 1 },
  animate: { opacity: 1 },
  exit: { opacity: 0, y: -10, transition: { duration: 0.22 } },
};
function Shutter() {
  return (
    <motion.div className="shutter" aria-hidden initial={{ y: 0 }} animate={{ y: '-104%' }}
      transition={{ duration: 0.85, delay: 0.1, ease: [0.77, 0, 0.18, 1] }}>
      <i className="handle" />
    </motion.div>
  );
}
const stagger = { animate: { transition: { staggerChildren: 0.07, delayChildren: 0.5 } } };
const rise = { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

function Logo({ size = 'md' }) {
  return (
    <motion.div className={`logo ${size}`} animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
      <img src="/logo.webp" alt="SurfSync Infotech" onError={(e) => { if (!e.target.dataset.f) { e.target.dataset.f = 1; e.target.src = '/logo.png'; } }} />
      <i className="shine" />
    </motion.div>
  );
}

function Background() {
  return (
    <div className="bg" aria-hidden>
      <div className="dots" />
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" /><div className="blob b4" />
    </div>
  );
}

function Progress({ step, total }) {
  return (
    <div className="progress">
      <div className="bar"><motion.i animate={{ width: `${(step / total) * 100}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} /></div>
      <small>Step {step} of {total}</small>
    </div>
  );
}

function Title({ kicker, children, sub }) {
  return (
    <>
      {kicker && <motion.div variants={rise} className="kicker">{kicker}</motion.div>}
      <motion.h2 variants={rise}>{children}</motion.h2>
      {sub && <motion.p variants={rise} className="sub">{sub}</motion.p>}
    </>
  );
}

function Options({ options, icons, hints, value, onPick }) {
  return (
    <motion.div variants={stagger} className={`options ${options.length === 2 ? 'two' : ''}`}>
      {options.map((o, i) => {
        const Icon = icons?.[i];
        return (
          <motion.button key={o} variants={rise} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
            className={`opt ${value === o ? 'on' : ''}`} onClick={() => onPick(o)}>
            {Icon && <span className="ico"><Icon /></span>}
            <span className="lbl">{o}{hints && <small>{hints[i]}</small>}</span>
            <span className="tick"><LuCheck /></span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

function Nav({ onBack, onNext, nextLabel = 'Continue', disabled, loading }) {
  return (
    <motion.div variants={rise} className="nav">
      {onBack ? <button className="ghost" onClick={onBack}><LuArrowLeft /> Back</button> : <span />}
      {onNext && (
        <button className="cta" disabled={disabled || loading} onClick={onNext}>
          {loading ? <span className="spin" /> : <>{nextLabel} <LuArrowRight /></>}
        </button>
      )}
    </motion.div>
  );
}

function VideoCard() {
  const [failed, setFailed] = useState(!VIDEO_URL);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const play = () => { setPlaying(true); setTimeout(() => ref.current?.play(), 50); };
  return (
    <motion.div variants={rise} className="video-wrap">
      <motion.span className="chip c1" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}><LuGlobe /> Web</motion.span>
      <motion.span className="chip c2" animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }}><LuSmartphone /> Mobile Apps</motion.span>
      <motion.span className="chip c3" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity }}><LuBot /> AI Solutions</motion.span>
      <div className="video">
        {!failed && (
          <video ref={ref} src={VIDEO_URL} playsInline controls={playing} preload="metadata" onError={() => setFailed(true)} onEnded={() => setPlaying(false)} />
        )}
        {!failed && !playing && (
          <button className="play" onClick={play} aria-label="Play company video">
            <span className="ring"><LuPlay /></span>
            <em>Watch our story</em>
          </button>
        )}
        {failed && <div className="vph"><span className="ring"><LuPlay /></span><p>Company video</p></div>}
      </div>
    </motion.div>
  );
}

function Corners({ top }) {
  return (
    <div className="corners" aria-hidden>
      <div className={`cl ${top ? 'top' : 'bottom'}`}>
        <i className="r r1" /><i className="r r2" /><i className="r r3" />
        <span className="core"><LuRocket /></span>
        <span className="orb-n n1"><LuCode /></span>
        <span className="orb-n n2"><LuCloud /></span>
        <span className="orb-n n3"><LuDatabase /></span>
      </div>
      <div className="cr">        <motion.div className="mini m3" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
          <code><em>&lt;</em>build<em>/&gt;</em></code><span className="caret" />
        </motion.div>
      </div>
    </div>
  );
}

const PERKS = [
  [LuMessageSquareText, 'Free expert consultation'],
  [LuFileText, 'Tailored proposal & quote'],
  [LuPhoneCall, 'Quick call-back from our team'],
];
function Aside({ step }) {
  return (
    <aside className="aside">
      <div className="orbit"><span /><span /><span /></div>
      <div className="aside-in">
        <AnimatePresence mode="wait">
          <motion.div key={step} className="big-n" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            0{step}<small>/08</small>
          </motion.div>
        </AnimatePresence>
        <h3>Let's build something <span>remarkable</span> together.</h3>
        <ul>{PERKS.map(([I, t]) => <li key={t}><span><I /></span>{t}</li>)}</ul>
      </div>
    </aside>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState({ service: '', name: '', phone: '', email: '', project_type: '', budget: '', timeline: '', existing_status: '', requirements: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [token, setToken] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [cool, setCool] = useState(0);
  const otpRefs = useRef([]);
  const utm = useMemo(readUtm, []);

  const go = (n) => { setErr(''); setDir(n > step ? 1 : -1); setStep(n); };
  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const pick = (k, v) => { set(k, v); setTimeout(() => go(step + 1), 380); };

  useEffect(() => { if (cool > 0) { const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); } }, [cool]);
  useEffect(() => { if (step === 3) setTimeout(() => otpRefs.current[0]?.focus(), 600); }, [step]);

  const detailsErr = () => {
    if (d.name.trim().length < 2) return 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(d.phone)) return 'Enter a valid 10-digit Indian mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return 'Enter a valid email address.';
    return '';
  };
  const doSend = async (advance) => {
    setBusy(true); setErr('');
    try {
      await sendOtp({ name: d.name, email: d.email, phone: d.phone, service: d.service, utm });
      setCool(60); setOtp(['', '', '', '', '', '']);
      if (advance) go(3);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const onDetails = () => { const m = detailsErr(); if (m) return setErr(m); doSend(true); };
  const doVerify = async (code) => {
    setBusy(true); setErr('');
    try { const r = await verifyOtp({ phone: d.phone, otp: code }); setToken(r.token); go(4); }
    catch (e) { setErr(e.message); setOtp(['', '', '', '', '', '']); otpRefs.current[0]?.focus(); }
    finally { setBusy(false); }
  };
  const onOtpChange = (i, v) => {
    const digits = v.replace(/\D/g, '');
    if (digits.length > 1) {
      const arr = digits.slice(0, 6).split(''); setOtp(['', '', '', '', '', ''].map((_, k) => arr[k] || ''));
      if (arr.length === 6) doVerify(arr.join('')); else otpRefs.current[arr.length]?.focus(); return;
    }
    const n = [...otp]; n[i] = digits; setOtp(n);
    if (digits && i < 5) otpRefs.current[i + 1]?.focus();
    if (n.every(Boolean)) doVerify(n.join(''));
  };
  const finish = async () => {
    setBusy(true); setErr('');
    try {
      await submitLead({ token, answers: { project_type: d.project_type, budget: d.budget, timeline: d.timeline, existing_status: d.existing_status, requirements: d.requirements } });
      go(9);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  const T = TYPES[d.service || 'website'];
  const A = { variants: stagger, initial: 'initial', animate: 'animate' };
  const screens = {
    0: (
      <motion.div {...A} className="hero">
        <div className="hero-l">
          <motion.div variants={rise} className="hero-logo"><div className="hl-in"><Logo size="xl" /></div></motion.div>
          <motion.div variants={rise} className="kicker">Free project consultation</motion.div>
          <motion.h1 variants={rise}>A smarter way to build your <span className="grad">digital future</span></motion.h1>
          <motion.p variants={rise} className="sub">Answer a few quick questions and our experts will craft a tailored plan and quote for your business.</motion.p>
          <motion.div variants={rise}><button className="cta big" onClick={() => go(1)}>Get Started <LuArrowRight /></button></motion.div>
          <motion.div variants={rise} className="trust"><span><LuClock /> Takes 2 minutes</span><span><LuShieldCheck /> 100% confidential</span><span><LuTarget /> No obligation</span></motion.div>
        </div>
        <VideoCard />
      </motion.div>
    ),
    1: (
      <motion.div {...A}>
        <Title kicker="Let's begin" sub="Pick the service you're interested in.">What are you looking to build?</Title>
        <Options value={d.service === 'website' ? SERVICES.options[0] : d.service === 'app' ? SERVICES.options[1] : ''} onPick={(v) => { set('service', v === SERVICES.options[0] ? 'website' : 'app'); setTimeout(() => go(2), 380); }}
          options={SERVICES.options} icons={SERVICES.icons} hints={SERVICES.hints} />
        <Nav onBack={() => go(0)} />
      </motion.div>
    ),
    2: (
      <motion.div {...A}>
        <Title kicker="About you" sub="We'll send a one-time code to verify your mobile number.">Tell us how to reach you</Title>
        <motion.div variants={rise} className="fields">
          <label className="f"><span>Full name</span><div className="in"><LuUser /><input value={d.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Rahul Sharma" autoComplete="name" /></div></label>
          <label className="f"><span>Mobile number</span><div className="in"><LuPhone /><i className="cc">+91</i><input value={d.phone} inputMode="numeric" maxLength={10} onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))} placeholder="98765 43210" autoComplete="tel-national" /></div></label>
          <label className="f"><span>Email address</span><div className="in"><LuMail /><input type="email" value={d.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" autoComplete="email" onKeyDown={(e) => e.key === 'Enter' && onDetails()} /></div></label>
        </motion.div>
        <Nav onBack={() => go(1)} onNext={onDetails} nextLabel="Send OTP" loading={busy} />
      </motion.div>
    ),
    3: (
      <motion.div {...A} className="center">
        <Title kicker="Verify your number" sub={<>We sent a 6-digit code to <b>+91 {d.phone}</b> <button className="link" onClick={() => go(2)}>Change</button></>}>Enter the OTP</Title>
        <motion.div variants={rise} className="otp">
          {otp.map((v, i) => (
            <input key={i} ref={(el) => (otpRefs.current[i] = el)} value={v} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6}
              onChange={(e) => onOtpChange(i, e.target.value)} onKeyDown={(e) => e.key === 'Backspace' && !otp[i] && i > 0 && otpRefs.current[i - 1]?.focus()} disabled={busy} />
          ))}
        </motion.div>
        <motion.div variants={rise} className="resend">
          {busy ? <span className="spin dark" /> : cool > 0 ? <>Resend OTP in <b>{cool}s</b></> : <button className="link" onClick={() => doSend(false)}>Resend OTP</button>}
        </motion.div>
        <Nav onBack={() => go(2)} onNext={() => otp.every(Boolean) && doVerify(otp.join(''))} nextLabel="Verify" disabled={!otp.every(Boolean)} loading={busy} />
      </motion.div>
    ),
    4: (<motion.div {...A}><Title kicker="Your project">{T.title}</Title>
      <Options value={d.project_type} options={T.options} icons={T.icons} onPick={(v) => pick('project_type', v)} /><Nav onBack={() => go(3)} /></motion.div>),
    5: (<motion.div {...A}><Title kicker="Budget" sub="This helps us suggest the right solution. It's only an estimate.">What is your estimated project budget?</Title>
      <Options value={d.budget} {...BUDGETS} onPick={(v) => pick('budget', v)} /><Nav onBack={() => go(4)} /></motion.div>),
    6: (<motion.div {...A}><Title kicker="Timeline">When are you planning to start your project?</Title>
      <Options value={d.timeline} {...TIMELINES} onPick={(v) => pick('timeline', v)} /><Nav onBack={() => go(5)} /></motion.div>),
    7: (<motion.div {...A}><Title kicker="Current setup">{EXISTING_TITLE[d.service || 'website']}</Title>
      <Options value={d.existing_status} {...EXISTING} onPick={(v) => pick('existing_status', v)} /><Nav onBack={() => go(6)} /></motion.div>),
    8: (
      <motion.div {...A}>
        <Title kicker="Last step" sub="The more detail you share, the better our proposal.">Briefly describe your project requirements</Title>
        <motion.div variants={rise}>
          <textarea className="ta" rows={6} maxLength={3000} value={d.requirements} onChange={(e) => set('requirements', e.target.value)}
            placeholder="Tell us about your business, your idea, and the features you need." />
        </motion.div>
        <Nav onBack={() => go(7)} onNext={finish} nextLabel="Submit" loading={busy} />
      </motion.div>
    ),
    9: (
      <motion.div {...A} className="center thanks">
        <motion.div variants={rise} className="check">
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
        </motion.div>
        <motion.h1 variants={rise}>Thank you, <span className="grad">{d.name.split(' ')[0]}!</span></motion.h1>
        <motion.p variants={rise} className="sub">We've received your details. Our team will get back to you shortly with the next steps.</motion.p>
        <motion.div variants={rise} className="next">
          <div><b>1</b><span>Our expert reviews your requirements</span></div>
          <div><b>2</b><span>We call you on +91 {d.phone}</span></div>
          <div><b>3</b><span>You get a tailored plan & quote</span></div>
        </motion.div>
        <motion.a variants={rise} className="ghost line" href="https://surfsyncinfotech.in/" target="_blank" rel="noreferrer">Visit surfsyncinfotech.in <LuExternalLink /></motion.a>
      </motion.div>
    ),
  };

  const split = step >= 1 && step <= 8;
  return (
    <>
      <Background />
      <Corners top={step !== 0} />
      <div className="shell">
        <header className="top">
          <Logo size="md" />
          <span className="secure"><LuLock /> Free & confidential</span>
        </header>
        {split && <Progress step={step} total={8} />}
        <main className={`stage ${split ? 'split' : step === 0 ? 'hero-stage' : 'wide'}`}>
          <section className={`card ${split ? 'two' : ''}`}>
            {split && <Aside step={step} />}
            <div className="pane">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div key={step} className="slide" variants={slide} initial="initial" animate="animate" exit="exit">
                  <Shutter />
                  {screens[step]}
                </motion.div>
              </AnimatePresence>
              <AnimatePresence>{err && <motion.div className="err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err}</motion.div>}</AnimatePresence>
            </div>
          </section>
        </main>
        <footer className="foot">© {new Date().getFullYear()} SurfSync Infotech · surfsyncinfotech.in</footer>
      </div>
    </>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LuArrowRight, LuArrowLeft, LuCheck, LuLock, LuShieldCheck, LuClock, LuTarget, LuPlay, LuUser,
  LuMail, LuPhone, LuBadgeCheck, LuMessageSquareText, LuPhoneCall, LuFileText, LuExternalLink, LuGlobe, LuSmartphone, LuBot, LuCode, LuCloud, LuDatabase, LuCheck as LuOk, LuRocket, LuVolume2, LuVolumeX, LuSend,
} from 'react-icons/lu';
import { BUDGETS, TIMELINES, EXISTING, TYPES, EXISTING_TITLE, SERVICES, VIDEO_URL, API, WHATSAPP_NUMBER, BUDGET_SPOKEN } from './config.js';
import { sendOtp, verifyOtp, submitLead, uploadVoice, readUtm } from './api.js';
import Preloader from './components/Preloader.jsx';
import BudgetCards from './components/BudgetCards.jsx';
import Recorder from './components/Recorder.jsx';
import CallPicker, { prettyDate } from './components/CallPicker.jsx';
import LeftDecor from './components/LeftDecor.jsx';
import { Lang, translate, useT } from './i18n.js';
import { canSpeak, speak, stopSpeaking, hindiMissing } from './speak.js';
import { whatsappLink } from './whatsapp.js';

// Order of the screens. Contact details (2) and the OTP (3) now come last, just before the thank-you page.
const FLOW = [0, 1, 4, 5, 6, 7, 8, 9, 2, 3, 10];

const slide = {
  initial: { opacity: 1 },
  animate: { opacity: 1 },
  exit: { opacity: 0, y: -8, transition: { duration: 0.12 } },
};
function Shutter() {
  return (
    <motion.div className="shutter" aria-hidden initial={{ y: 0 }} animate={{ y: '-104%', transitionEnd: { display: 'none' } }}
      transition={{ duration: 0.85, delay: 0.1, ease: [0.77, 0, 0.18, 1] }}>
      <i className="handle" />
    </motion.div>
  );
}
const stagger = { animate: { transition: { staggerChildren: 0.035, delayChildren: 0.15 } } };
const rise = { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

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
  const lang = React.useContext(Lang);
  return (
    <div className="progress">
      <div className="bar"><motion.i animate={{ width: `${(step / total) * 100}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} /></div>
      <small>{lang === 'hi' ? `चरण ${step} / ${total}` : `Step ${step} of ${total}`}</small>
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
  const t = useT();
  return (
    <motion.div variants={stagger} className={`options ${options.length === 2 ? 'two' : ''}`}>
      {options.map((o, i) => {
        const Icon = icons?.[i];
        return (
          <motion.button key={o} variants={rise} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
            className={`opt ${(Array.isArray(value) ? value.includes(o) : value === o) ? 'on' : ''}`}
            aria-pressed={Array.isArray(value) ? value.includes(o) : value === o} onClick={() => onPick(o)}>
            {Icon && <span className="ico"><Icon /></span>}
            <span className="lbl">{t(o)}{hints && <small>{t(hints[i])}</small>}</span>
            <span className="tick"><LuCheck /></span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

function Nav({ onBack, onNext, nextLabel = 'Continue', disabled, loading }) {
  const t = useT();
  return (
    <motion.div variants={rise} className="nav">
      {onBack ? <button className="ghost" onClick={onBack}><LuArrowLeft /> {t('Back')}</button> : <span />}
      {onNext && (
        <button className="cta" disabled={disabled || loading} onClick={onNext}>
          {loading ? <span className="spin" /> : <>{t(nextLabel)} <LuArrowRight /></>}
        </button>
      )}
    </motion.div>
  );
}

function VideoCard() {
  const t = useT();
  const [failed, setFailed] = useState(!VIDEO_URL);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const play = () => { setPlaying(true); setTimeout(() => ref.current?.play(), 50); };
  return (
    <motion.div variants={rise} className="video-wrap">
      <motion.span className="chip c1" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}><LuGlobe /> {t('Web')}</motion.span>
      <motion.span className="chip c2" animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }}><LuSmartphone /> {t('Mobile Apps')}</motion.span>
      <motion.span className="chip c3" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity }}><LuBot /> {t('AI Solutions')}</motion.span>
      <div className="video">
        {!failed && (
          <video ref={ref} src={VIDEO_URL} playsInline controls={playing} preload="metadata" onError={() => setFailed(true)} onEnded={() => setPlaying(false)} />
        )}
        {!failed && !playing && (
          <button className="play" onClick={play} aria-label="Play company video">
            <span className="ring"><LuPlay /></span>
            <em>{t('Watch our story')}</em>
          </button>
        )}
        {failed && <div className="vph"><span className="ring"><LuPlay /></span><p>{t('Company video')}</p></div>}
      </div>
    </motion.div>
  );
}

function Corners({ top }) {
  return (
    <div className="corners" aria-hidden>
      {top && <LeftDecor />}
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
  const t = useT();
  return (
    <aside className="aside">
      <div className="orbit"><span /><span /><span /></div>
      <div className="aside-in">
        <AnimatePresence mode="wait">
          <motion.div key={step} className="big-n" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            0{step}<small>/09</small>
          </motion.div>
        </AnimatePresence>
        <h3>{t("Let's build something")} <span>{t('remarkable')}</span> {t('together.')}</h3>
        <ul>{PERKS.map(([I, x]) => <li key={x}><span><I /></span>{t(x)}</li>)}</ul>
      </div>
    </aside>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState({ services: [], types: { website: [], app: [] }, service: '', name: '', phone: '', email: '', project_type: '', budget: '', timeline: '', existing_status: '', requirements: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [token, setToken] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [cool, setCool] = useState(0);
  const otpRefs = useRef([]);
  const utm = useMemo(readUtm, []);
  const [intro, setIntro] = useState(true);
  const [voice, setVoice] = useState(null);
  const [recording, setRecording] = useState(false);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const [call, setCall] = useState({ date: '', slot: '' });
  const [wa, setWa] = useState('');
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('lang') === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } });
  const [voiceOn, setVoiceOn] = useState(false);
  const t = (s) => translate(lang, s);

  const pos = FLOW.indexOf(step);
  const go = (n) => { setErr(''); setDir(n > step ? 1 : -1); setStep(n); };
  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const pick = (k, v) => { set(k, v); setTimeout(() => go(FLOW[pos + 1]), 220); };
  const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const toggleService = (key) => setD((p) => {
    const services = ['website', 'app'].filter((s) => flip(p.services, key).includes(s));
    return { ...p, services, service: services[0] || '' };
  });
  const say = (v) => { if (voiceOn) speak([t(v)], lang); };
  const toggleType = (key, v) => setD((p) => ({ ...p, types: { ...p.types, [key]: flip(p.types[key], v) } }));
  const chosen = d.services.length ? d.services : ['website'];
  const both = chosen.length > 1;
  const typesDone = chosen.every((s) => d.types[s].length);
  const projectType = chosen.map((s) => (both ? `${s === 'app' ? 'App' : 'Website'}: ` : '') + d.types[s].join(', ')).join('; ');

  useEffect(() => { if (cool > 0) { const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); } }, [cool]);
  useEffect(() => { if (step === 3) setTimeout(() => otpRefs.current[0]?.focus(), 350); }, [step]);
  // A long screen must not leave the next one scrolled halfway down (phones)
  useEffect(() => { window.scrollTo(0, 0); }, [step]);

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
      setCool(60); setOtp(['', '', '', '', '', '']); setToken('');
      if (advance) go(3);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const onDetails = () => { const m = detailsErr(); if (m) return setErr(m); doSend(true); };
  const doVerify = async (code) => {
    setBusy(true); setErr('');
    let tk = token;
    if (!tk) {
      try { const r = await verifyOtp({ phone: d.phone, otp: code }); tk = r.token; setToken(tk); }
      catch (e) { setErr(e.message); setOtp(['', '', '', '', '', '']); otpRefs.current[0]?.focus(); setBusy(false); return; }
    }
    await finish(tk); // if sending fails, pressing Verify again sends again (the code is already accepted)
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
  const onCall = () => {
    if (!(call.date && call.slot)) return setErr('Pick a date and a time, or choose "Skip, call me anytime".');
    go(2);
  };
  const finish = async (tk) => {
    const picked = !!(call.date && call.slot);
    setBusy(true); setErr('');
    try {
      // A failed voice upload must never stop the enquiry from being saved.
      let hasVoice = false;
      let voiceUrl = '';
      if (voice) {
        try { const up = await uploadVoice(tk, voice.blob); hasVoice = true; if (up?.file) voiceUrl = `${API}/voice/${up.file}`; } catch { hasVoice = false; }
      }
      setVoiceFailed(!!voice && !hasVoice);
      const when = picked ? { call_date: call.date, call_slot: call.slot } : {};
      await submitLead({ token: tk, answers: { services: d.services, project_type: projectType, budget: d.budget, timeline: d.timeline, existing_status: d.existing_status, requirements: d.requirements, has_voice: hasVoice, ...when } });
      setWa(whatsappLink(WHATSAPP_NUMBER, {
        ...d, services: chosen, project_type: projectType, hasVoice, voiceUrl,
        call: picked ? `${prettyDate(call.date)}, ${call.slot}` : '',
      }));
      go(10);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  // Open WhatsApp by itself after the thank-you page has been seen (the button does the same)
  useEffect(() => {
    if (step !== 10 || !wa) return undefined;
    const timer = setTimeout(() => { window.location.href = wa; }, 4000);
    return () => clearTimeout(timer);
  }, [step, wa]);

  // What the voice reads on each screen
  const script = () => {
    const after = 'After choosing, tap Continue.';
    const lists = {
      0: ['Free project consultation', 'Answer a few quick questions and our experts will craft a tailored plan and quote for your business.', 'Tap the Get Started button.'],
      1: ['What are you looking to build?', 'Pick one, or both if you need a website and an app.', ...SERVICES.options, after],
      2: ['Tell us how to reach you', 'Type your name, your mobile number and your email. Then tap Send OTP.'],
      3: ['Enter the OTP', 'We sent a code by SMS to your mobile. Type the six digits here.'],
      4: [both ? 'What do you want us to build?' : TYPES[chosen[0]].title, 'You can choose more than one.',
        ...chosen.flatMap((s) => [both && (s === 'app' ? 'Your app' : 'Your website'), ...TYPES[s].options]), after],
      5: ['What is your estimated project budget?', ...BUDGET_SPOKEN],
      6: ['When are you planning to start your project?', ...TIMELINES.options],
      7: [EXISTING_TITLE[both ? 'both' : chosen[0]], ...EXISTING.options],
      8: ['Briefly describe your project requirements', 'To speak, tap the orange microphone button. Tap again to stop. Then tap Continue.'],
      9: ['When should we connect with you?', 'Tap a date, then choose a time. Then tap Continue.', 'Morning', 'Afternoon', 'Evening'],
      10: ["We've received your details. Our team will get back to you shortly with the next steps.", 'WhatsApp will open. Press the send button there.'],
    };
    return (lists[step] || []).filter(Boolean).map(t);
  };
  useEffect(() => {
    try { localStorage.setItem('lang', lang); } catch { /* private mode */ }
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => { if (voiceOn && !intro) speak(script(), lang); }, [step, lang]);
  useEffect(() => { if (voiceOn && err) speak([t(err)], lang); }, [err]);
  useEffect(() => stopSpeaking, []);
  const toggleVoice = () => {
    if (voiceOn) stopSpeaking(); else if (!recording) speak(script(), lang);
    setVoiceOn(!voiceOn);
  };

  const A = { variants: stagger, initial: 'initial', animate: 'animate' };
  const screens = {
    0: (
      <motion.div {...A} className="hero">
        <div className="hero-l">
          <motion.div variants={rise} className="hero-logo"><div className="hl-in"><Logo size="xl" /></div></motion.div>
          <motion.div variants={rise} className="kicker">{t('Free project consultation')}</motion.div>
          <motion.h1 variants={rise}>{t('A smarter way to build your')} <span className="grad">{t('digital future')}</span>{lang === 'hi' && ' बेहतर तरीके से बनाएँ'}</motion.h1>
          <motion.p variants={rise} className="sub">{t('Answer a few quick questions and our experts will craft a tailored plan and quote for your business.')}</motion.p>
          <motion.div variants={rise}><button className="cta big" onClick={() => go(1)}>{t('Get Started')} <LuArrowRight /></button></motion.div>
          <motion.div variants={rise} className="trust"><span><LuClock /> {t('Takes 2 minutes')}</span><span><LuShieldCheck /> {t('100% confidential')}</span><span><LuTarget /> {t('No obligation')}</span></motion.div>
        </div>
        <VideoCard />
      </motion.div>
    ),
    1: (
      <motion.div {...A}>
        <Title kicker={t("Let's begin")} sub={t('Pick one, or both if you need a website and an app.')}>{t('What are you looking to build?')}</Title>
        <Options value={d.services.map((s) => SERVICES.options[s === 'app' ? 1 : 0])} onPick={(v) => { say(v); toggleService(v === SERVICES.options[0] ? 'website' : 'app'); }}
          options={SERVICES.options} icons={SERVICES.icons} hints={SERVICES.hints} />
        <Nav onBack={() => go(0)} onNext={() => go(4)} disabled={!d.services.length} />
      </motion.div>
    ),
    2: (
      <motion.div {...A}>
        <Title kicker={t('Last step')} sub={t("We'll send a one-time code to verify your mobile number.")}>{t('Tell us how to reach you')}</Title>
        <motion.div variants={rise} className="fields">
          <label className="f"><span>{t('Full name')}</span><div className="in"><LuUser /><input value={d.name} onChange={(e) => set('name', e.target.value)} placeholder={t('e.g. Rahul Sharma')} autoComplete="name" /></div></label>
          <label className="f"><span>{t('Mobile number')}</span><div className="in"><LuPhone /><i className="cc">+91</i><input value={d.phone} inputMode="numeric" maxLength={10} onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))} placeholder="98765 43210" autoComplete="tel-national" /></div></label>
          <label className="f"><span>{t('Email address')}</span><div className="in"><LuMail /><input type="email" value={d.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" autoComplete="email" onKeyDown={(e) => e.key === 'Enter' && onDetails()} /></div></label>
        </motion.div>
        <Nav onBack={() => go(9)} onNext={onDetails} nextLabel="Send OTP" loading={busy} />
      </motion.div>
    ),
    3: (
      <motion.div {...A} className="center">
        <Title kicker={t('Verify your number')} sub={<>{t('We sent a 6-digit code to')} <b>+91 {d.phone}</b> <button className="link" onClick={() => go(2)}>{t('Change')}</button></>}>{t('Enter the OTP')}</Title>
        <motion.div variants={rise} className="otp">
          {otp.map((v, i) => (
            <input key={i} ref={(el) => (otpRefs.current[i] = el)} value={v} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6}
              onChange={(e) => onOtpChange(i, e.target.value)} onKeyDown={(e) => e.key === 'Backspace' && !otp[i] && i > 0 && otpRefs.current[i - 1]?.focus()} disabled={busy} />
          ))}
        </motion.div>
        <motion.div variants={rise} className="resend">
          {busy ? <span className="spin dark" /> : cool > 0 ? (lang === 'hi' ? <><b>{cool}s</b> बाद OTP दोबारा भेज सकते हैं</> : <>Resend OTP in <b>{cool}s</b></>) : <button className="link" onClick={() => doSend(false)}>{t('Resend OTP')}</button>}
        </motion.div>
        <Nav onBack={() => go(2)} onNext={() => otp.every(Boolean) && doVerify(otp.join(''))} nextLabel="Verify" disabled={!otp.every(Boolean)} loading={busy} />
      </motion.div>
    ),
    4: (
      <motion.div {...A}>
        <Title kicker={t('Your project')} sub={t('You can choose more than one.')}>{t(both ? 'What do you want us to build?' : TYPES[chosen[0]].title)}</Title>
        {chosen.map((s) => (
          <motion.div key={s} variants={stagger} className="group">
            {both && <motion.h4 variants={rise}>{t(s === 'app' ? 'Your app' : 'Your website')}</motion.h4>}
            <Options value={d.types[s]} options={TYPES[s].options} icons={TYPES[s].icons} onPick={(v) => { say(v); toggleType(s, v); }} />
          </motion.div>
        ))}
        <Nav onBack={() => go(1)} onNext={() => go(5)} disabled={!typesDone} />
      </motion.div>
    ),
    5: (<motion.div {...A}><Title kicker={t('Budget')} sub={t("This helps us suggest the right solution. It's only an estimate.")}>{t('What is your estimated project budget?')}</Title>
      <BudgetCards value={d.budget} {...BUDGETS} onPick={(v) => pick('budget', v)} /><Nav onBack={() => go(4)} /></motion.div>),
    6: (<motion.div {...A}><Title kicker={t('Timeline')}>{t('When are you planning to start your project?')}</Title>
      <Options value={d.timeline} {...TIMELINES} onPick={(v) => pick('timeline', v)} /><Nav onBack={() => go(5)} /></motion.div>),
    7: (<motion.div {...A}><Title kicker={t('Current setup')}>{t(EXISTING_TITLE[both ? 'both' : chosen[0]])}</Title>
      <Options value={d.existing_status} {...EXISTING} onPick={(v) => pick('existing_status', v)} /><Nav onBack={() => go(6)} /></motion.div>),
    8: (
      <motion.div {...A}>
        <Title kicker={t('Your idea')} sub={t('Speak or type, whichever is easier for you.')}>{t('Briefly describe your project requirements')}</Title>
        <motion.div variants={rise}>
          <Recorder value={voice} onChange={setVoice} onRecording={setRecording} />
          <textarea className="ta" rows={5} maxLength={3000} value={d.requirements} onChange={(e) => set('requirements', e.target.value)}
            placeholder={t('Tell us about your business, your idea, and the features you need.')} />
        </motion.div>
        <Nav onBack={() => go(7)} onNext={() => go(9)} disabled={recording} />
      </motion.div>
    ),
    9: (
      <motion.div {...A}>
        <Title kicker={t('Call time')} sub={t('Choose the day and time that suit you, and our team will call you.')}>{t('When should we connect with you?')}</Title>
        <motion.div variants={rise}><CallPicker value={call} onChange={(v) => { setCall(v); setErr(''); }} /></motion.div>
        <motion.div variants={rise}><button className="link skip" onClick={() => { setCall({ date: '', slot: '' }); setErr(''); go(2); }}>{t('Skip, call me anytime')}</button></motion.div>
        <Nav onBack={() => go(8)} onNext={onCall} />
      </motion.div>
    ),
    10: (
      <motion.div {...A} className="center thanks">
        <motion.div variants={rise} className="check">
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
        </motion.div>
        <motion.h1 variants={rise}>{t('Thank you,')} <span className="grad">{d.name.split(' ')[0]}!</span></motion.h1>
        <motion.p variants={rise} className="sub">{t("We've received your details. Our team will get back to you shortly with the next steps.")}</motion.p>
        {wa && (
          <motion.div variants={rise} className="wa-box">
            <a className="wa-btn" href={wa}><LuSend /> {t('Send details on WhatsApp')}</a>
            <small>{t('WhatsApp will open. Press the send button there.')}</small>
          </motion.div>
        )}
        <motion.div variants={rise} className="next">
          <div><b>1</b><span>{t('Our expert reviews your requirements')}</span></div>
          <div><b>2</b><span>{t('We call you on')} +91 {d.phone}{call.date && ` · ${prettyDate(call.date, lang)}, ${t(call.slot.split(' (')[0])}`}</span></div>
          <div><b>3</b><span>{t('You get a tailored plan & quote')}</span></div>
        </motion.div>
        {voiceFailed && <motion.p variants={rise} className="rec-note">{t('Your details are saved, but the voice note could not be sent. Our team will ask you about it on the call.')}</motion.p>}
        <motion.a variants={rise} className="ghost line" href="https://surfsyncinfotech.in/" target="_blank" rel="noreferrer">{t('Visit surfsyncinfotech.in')} <LuExternalLink /></motion.a>
      </motion.div>
    ),
  };

  const split = pos >= 1 && pos <= 9;
  return (
    <Lang.Provider value={lang}>
      <AnimatePresence>{intro && <Preloader onDone={() => setIntro(false)} />}</AnimatePresence>
      <Background />
      {!intro && <><Corners top={step !== 0} />
      <div className="shell">
        <header className="top">
          <Logo size="md" />
          <div className="tools">
            <span className="secure"><LuLock /> {t('Free & confidential')}</span>
            <div className="lang" role="group" aria-label="Language">
              <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
              <button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>हिंदी</button>
            </div>
            {canSpeak && (
              <button type="button" className={`say ${voiceOn ? 'on' : ''}`} aria-pressed={voiceOn} onClick={toggleVoice}>
                {voiceOn ? <LuVolume2 /> : <LuVolumeX />}<span>{t('Listen')}</span>
              </button>
            )}
          </div>
        </header>
        {voiceOn && lang === 'hi' && hindiMissing() && <p className="no-voice">{t('This device has no Hindi voice.')}</p>}
        {split && <Progress step={pos} total={9} />}
        <main className={`stage ${split ? 'split' : step === 0 ? 'hero-stage' : 'wide'}`}>
          <section className={`card ${split ? 'two' : ''}`}>
            {split && <Aside step={pos} />}
            <div className="pane">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div key={step} className="slide" variants={slide} initial="initial" animate="animate" exit="exit">
                  <Shutter />
                  {screens[step]}
                </motion.div>
              </AnimatePresence>
              <AnimatePresence>{err && <motion.div className="err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{t(err)}</motion.div>}</AnimatePresence>
            </div>
          </section>
        </main>
        <footer className="foot">© {new Date().getFullYear()} SurfSync Infotech · surfsyncinfotech.in</footer>
      </div></>}
    </Lang.Provider>
  );
}

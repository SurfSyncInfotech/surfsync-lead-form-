import React, { useEffect, useRef, useState } from 'react';
import { LuMic, LuSquare, LuPlay, LuPause, LuTrash2, LuRefreshCw } from 'react-icons/lu';
import { useT } from '../i18n.js';
import { stopSpeaking } from '../speak.js';

const MAX_SEC = 120;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function Recorder({ value, onChange, onRecording }) {
  const t = useT();
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [msg, setMsg] = useState('');
  const recorder = useRef(null);
  const timer = useRef(null);
  const audio = useRef(null);
  const alive = useRef(true);
  const starting = useRef(false);
  const supported = !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined';

  const setRecording = (v) => { setRec(v); onRecording?.(v); };
  const stop = () => { clearInterval(timer.current); if (recorder.current?.state === 'recording') recorder.current.stop(); };
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop(); onRecording?.(false); }; }, []);

  const remove = () => { if (value) URL.revokeObjectURL(value.url); setPlaying(false); setPos(0); onChange(null); };

  const start = async () => {
    if (starting.current) return;
    starting.current = true; setMsg('');
    stopSpeaking();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((t) => t.stop());
      if (!alive.current) return release();
      remove();
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      const chunks = [];
      const began = Date.now();
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        release();
        if (!alive.current) return;
        setRecording(false);
        const blob = new Blob(chunks, { type: (r.mimeType || 'audio/webm').split(';')[0] });
        if (!blob.size) return setMsg('Nothing was recorded. Please try again.');
        onChange({ blob, url: URL.createObjectURL(blob), secs: Math.max(1, Math.round((Date.now() - began) / 1000)) });
      };
      recorder.current = r;
      r.start();
      setSecs(0); setRecording(true);
      timer.current = setInterval(() => {
        const s = (Date.now() - began) / 1000;
        setSecs(s);
        if (s >= MAX_SEC) stop();
      }, 250);
    } catch {
      setMsg('We could not use the microphone. Please allow it, or type your requirement below.');
    } finally { starting.current = false; }
  };

  const toggle = () => {
    stopSpeaking();
    const a = audio.current;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setMsg('This recording cannot be played here.'));
    else { a.pause(); setPlaying(false); }
  };

  if (!supported) return <p className="rec-note">{t('Voice recording does not work in this browser. Please type your requirement below.')}</p>;

  return (
    <div className={`rec ${rec ? 'live' : ''}`}>
      {rec ? (
        <>
          <button type="button" className="rec-btn stop" onClick={stop} aria-label="Stop recording"><LuSquare /></button>
          <div className="rec-mid"><b>{t('Recording…')} {clock(secs)}</b><span className="bars">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 6) * 0.12}s` }} />)}</span></div>
        </>
      ) : value ? (
        <>
          <button type="button" className="rec-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Listen'}>{playing ? <LuPause /> : <LuPlay />}</button>
          <div className="rec-mid">
            <b>{t('Your voice note')} · {clock(value.secs)}</b>
            <span className="track"><i style={{ width: `${Math.min(100, (pos / value.secs) * 100)}%` }} /></span>
          </div>
          <button type="button" className="rec-small" onClick={start} aria-label="Record again"><LuRefreshCw /></button>
          <button type="button" className="rec-small" onClick={remove} aria-label="Delete recording"><LuTrash2 /></button>
          <audio ref={audio} src={value.url} onTimeUpdate={(e) => setPos(e.target.currentTime)} onEnded={() => { setPlaying(false); setPos(0); }} />
        </>
      ) : (
        <>
          <button type="button" className="rec-btn" onClick={start} aria-label="Start recording"><LuMic /></button>
          <div className="rec-mid"><b>{t('Tap to speak')}</b><small>{t("Can't type? Record it in any language, up to 2 minutes.")}</small></div>
        </>
      )}
      {msg && <p className="rec-note">{t(msg)}</p>}
    </div>
  );
}

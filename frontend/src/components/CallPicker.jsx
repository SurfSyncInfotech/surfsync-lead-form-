import React, { useContext, useState } from 'react';
import { Lang, useT } from '../i18n.js';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

// Keep these labels the same as SLOTS in backend/src/routes/api.js
const SLOTS = [
  { label: 'Morning (10 AM - 1 PM)', name: 'Morning', time: '10 AM – 1 PM', last: 12 },
  { label: 'Afternoon (1 PM - 4 PM)', name: 'Afternoon', time: '1 – 4 PM', last: 15 },
  { label: 'Evening (4 PM - 7 PM)', name: 'Evening', time: '4 – 7 PM', last: 18 },
];
const DAYS_AHEAD = 30;
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const prettyDate = (s, lang) => new Date(`${s}T00:00:00`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

export default function CallPicker({ value, onChange }) {
  const lang = useContext(Lang);
  const t = useT();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(today); end.setDate(end.getDate() + DAYS_AHEAD);
  const chosen = value.date ? new Date(`${value.date}T00:00:00`) : today;
  const [month, setMonth] = useState(new Date(chosen.getFullYear(), chosen.getMonth(), 1));

  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(month.getDay()).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const over = (date, slot) => date === key(today) && now.getHours() >= slot.last;
  const dayOpen = (d) => d >= today && d <= end && !SLOTS.every((s) => over(key(d), s));
  const pickDay = (date) => {
    const keep = SLOTS.find((s) => s.label === value.slot && !over(date, s));
    onChange({ date, slot: keep ? keep.label : '' });
  };

  return (
    <div className="picker">
      <div className="cal">
        <div className="cal-head">
          <button type="button" onClick={() => move(-1)} disabled={month <= today} aria-label="Previous month"><LuChevronLeft /></button>
          <b>{month.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' })}</b>
          <button type="button" onClick={() => move(1)} disabled={new Date(month.getFullYear(), month.getMonth() + 1, 1) > end} aria-label="Next month"><LuChevronRight /></button>
        </div>
        <div className="cal-grid">
          {(lang === 'hi' ? ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((d, i) => <span key={i} className="dow">{d}</span>)}
          {cells.map((d, i) => d
            ? <button type="button" key={i} disabled={!dayOpen(d)} onClick={() => pickDay(key(d))}
                className={`day ${value.date === key(d) ? 'on' : ''} ${key(d) === key(today) ? 'today' : ''}`}>{d.getDate()}</button>
            : <span key={i} />)}
        </div>
      </div>
      <div className="slots">
        <p>{value.date ? `${t('Best time on')} ${prettyDate(value.date, lang)}` : t('First pick a date')}</p>
        {SLOTS.map((s) => (
          <button type="button" key={s.label} disabled={!value.date || over(value.date, s)}
            className={`slot ${value.slot === s.label ? 'on' : ''}`} onClick={() => onChange({ ...value, slot: s.label })}>
            <b>{t(s.name)}</b><small>{s.time}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

import express, { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';
import { normalizePhone } from '../services/sms.js';
import { issueOtp, checkOtp, signToken, readToken } from '../services/otp.js';
import { pushToCrm } from '../services/crm.js';
import { otpSendLimiter } from '../middleware/limits.js';

const r = Router();
const VOICE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const VOICE_TYPES = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' };
// Keep the same as the labels in frontend/src/components/CallPicker.jsx
const SLOTS = ['Morning (10 AM - 1 PM)', 'Afternoon (1 PM - 4 PM)', 'Evening (4 PM - 7 PM)'];
const clean = (v, n = 190) => String(v ?? '').trim().slice(0, n);
const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const wrap = (fn) => (req, res) => fn(req, res).catch((err) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : err.message });
});

r.get('/health', (_q, res) => res.json({ ok: true }));

// Step 1: save contact details + send OTP
r.post('/otp/send', otpSendLimiter, wrap(async (req, res) => {
  const b = req.body || {};
  const name = clean(b.name, 120), email = clean(b.email), service = b.service;
  const phone = normalizePhone(b.phone);
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!emailOk(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
  if (!phone) return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
  if (!['website', 'app'].includes(service)) return res.status(400).json({ error: 'Choose a service.' });

  const u = b.utm || {};
  const [open] = await pool.query(
    "SELECT id FROM leads WHERE phone=? AND status<>'completed' ORDER BY id DESC LIMIT 1", [phone]);
  let leadId = open[0]?.id;
  const vals = [name, email, service, clean(u.utm_source, 120), clean(u.utm_medium, 120),
    clean(u.utm_campaign), clean(u.utm_content)];
  if (leadId) {
    await pool.query(
      `UPDATE leads SET name=?, email=?, service=?, utm_source=?, utm_medium=?, utm_campaign=?, utm_content=? WHERE id=?`,
      [...vals, leadId]);
  } else {
    const [ins] = await pool.query(
      `INSERT INTO leads (name,email,service,utm_source,utm_medium,utm_campaign,utm_content,phone,ip_address,user_agent)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [...vals, phone, req.ip, clean(req.get('user-agent'), 255)]);
    leadId = ins.insertId;
  }
  await issueOtp(phone, req.ip);
  res.json({ ok: true, phone });
}));

// Step 2: verify OTP -> session token
r.post('/otp/verify', wrap(async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const otp = clean(req.body?.otp, 6);
  if (!phone || !/^\d{6}$/.test(otp)) return res.status(400).json({ error: 'Enter the 6-digit OTP.' });
  await checkOtp(phone, otp);
  const [rows] = await pool.query(
    "SELECT id FROM leads WHERE phone=? AND status<>'completed' ORDER BY id DESC LIMIT 1", [phone]);
  if (!rows[0]) return res.status(400).json({ error: 'Session not found. Please start again.' });
  await pool.query("UPDATE leads SET phone_verified=1, status='verified' WHERE id=?", [rows[0].id]);
  res.json({ ok: true, token: signToken(rows[0].id, phone) });
}));

// Optional voice note, sent just before the final submit
r.post('/leads/voice', express.raw({ type: 'audio/*', limit: '3mb' }), wrap(async (req, res) => {
  let claims;
  try { claims = readToken(clean(req.get('authorization')?.replace('Bearer ', ''), 1000)); }
  catch { return res.status(401).json({ error: 'Session expired. Please verify your number again.' }); }
  const ext = VOICE_TYPES[req.get('content-type')?.split(';')[0]];
  if (!ext || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'No recording received.' });

  const file = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  await fs.mkdir(VOICE_DIR, { recursive: true });
  await fs.writeFile(path.join(VOICE_DIR, file), req.body);
  try {
    const [[old]] = await pool.query('SELECT voice_file FROM lead_extras WHERE lead_id=?', [claims.leadId]);
    await pool.query(
      'INSERT INTO lead_extras (lead_id, voice_file) VALUES (?,?) ON DUPLICATE KEY UPDATE voice_file=VALUES(voice_file)',
      [claims.leadId, file]);
    if (old?.voice_file) await fs.rm(path.join(VOICE_DIR, old.voice_file), { force: true });
  } catch (err) {
    await fs.rm(path.join(VOICE_DIR, file), { force: true });
    throw err;
  }
  res.json({ ok: true, file });
}));

// The link the team opens to listen. File names are random, so they cannot be guessed.
r.get('/voice/:file', (req, res) => {
  const { file } = req.params;
  if (!/^[a-f0-9]{32}\.(webm|m4a|ogg)$/.test(file)) return res.status(404).json({ error: 'Not found' });
  res.sendFile(file, { root: VOICE_DIR }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'Not found' });
  });
});

// Call time and voice link. Any problem here is logged and never blocks the lead.
async function readExtras(leadId, a, base) {
  const services = ['website', 'app'].filter((s) => Array.isArray(a.services) && a.services.includes(s));
  const projectTypes = clean(a.project_type, 500);
  try {
    const slot = SLOTS.includes(a.call_slot) ? a.call_slot : null;
    const date = slot && /^\d{4}-\d{2}-\d{2}$/.test(a.call_date) ? a.call_date : null;
    await pool.query(
      `INSERT INTO lead_extras (lead_id, call_date, call_slot, services, project_types) VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE call_date=VALUES(call_date), call_slot=VALUES(call_slot), services=VALUES(services), project_types=VALUES(project_types)`,
      [leadId, date, date ? slot : null, services.join(','), projectTypes]);
    const [[x]] = await pool.query(
      "SELECT DATE_FORMAT(call_date,'%d %b %Y') d, call_slot, voice_file FROM lead_extras WHERE lead_id=?", [leadId]);
    return {
      services,
      projectTypes,
      call: x.d && x.call_slot ? `${x.d}, ${x.call_slot}` : '',
      voiceUrl: a.has_voice && x.voice_file ? `${base}/voice/${x.voice_file}` : '',
    };
  } catch (err) {
    console.error('Lead extras failed', leadId, err.message);
    return { services, projectTypes };
  }
}

// Step 3: final answers -> MySQL + CRM
r.post('/leads/submit', wrap(async (req, res) => {
  let claims;
  try { claims = readToken(clean(req.body?.token, 1000)); }
  catch { return res.status(401).json({ error: 'Session expired. Please verify your number again.' }); }
  const a = req.body?.answers || {};
  const f = {
    project_type: clean(a.project_type, 80), budget: clean(a.budget, 60),
    timeline: clean(a.timeline, 60), existing_status: clean(a.existing_status, 80),
    requirements: clean(a.requirements, 3000),
  };
  if (!f.project_type || !f.budget || !f.timeline || !f.existing_status)
    return res.status(400).json({ error: 'Please answer all questions.' });

  await pool.query(
    `UPDATE leads SET project_type=?, budget=?, timeline=?, existing_status=?, requirements=?, status='completed'
     WHERE id=? AND phone_verified=1`,
    [f.project_type, f.budget, f.timeline, f.existing_status, f.requirements, claims.leadId]);
  const [[lead]] = await pool.query('SELECT * FROM leads WHERE id=?', [claims.leadId]);

  const extras = await readExtras(claims.leadId, a, `${req.protocol}://${req.get('host')}${req.baseUrl}`);
  try {
    const crm = await pushToCrm(lead, extras);
    await pool.query('UPDATE leads SET crm_synced=?, crm_response=? WHERE id=?',
      [crm.ok ? 1 : 0, `${crm.status} ${crm.body}`, lead.id]);
    if (!crm.ok) console.error('CRM rejected lead', lead.id, crm.status, crm.body);
  } catch (err) {
    console.error('CRM push failed', lead.id, err.message);
    await pool.query('UPDATE leads SET crm_response=? WHERE id=?', [String(err.message).slice(0, 500), lead.id]);
  }
  res.json({ ok: true });
}));

export default r;

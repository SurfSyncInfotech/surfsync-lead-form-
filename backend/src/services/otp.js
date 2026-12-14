import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { sendSms, otpText } from './sms.js';

const TTL_MIN = Number(process.env.OTP_VALID_MINUTES || 10);
const MAX_ATTEMPTS = 4;
const COOLDOWN_SEC = Number(process.env.OTP_RESEND_SECONDS || 60);
const MAX_PER_HOUR = 5;
const hash = (otp, phone) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${phone}:${otp}`).digest('hex');

export async function issueOtp(phone, ip) {
  const [recent] = await pool.query(
    'SELECT created_at FROM otp_requests WHERE phone=? ORDER BY id DESC LIMIT 1', [phone]);
  if (recent[0] && Date.now() - new Date(recent[0].created_at).getTime() < COOLDOWN_SEC * 1000) {
    const err = new Error(`Please wait ${COOLDOWN_SEC} seconds before requesting another OTP.`);
    err.status = 429; throw err;
  }
  const [[{ c }]] = await pool.query(
    'SELECT COUNT(*) c FROM otp_requests WHERE phone=? AND created_at > (NOW() - INTERVAL 1 HOUR)', [phone]);
  if (c >= MAX_PER_HOUR) {
    const err = new Error('Too many OTP requests. Please try again later.');
    err.status = 429; throw err;
  }
  const otp = String(crypto.randomInt(100000, 1000000));
  const sms = await sendSms(phone, otpText(otp));
  await pool.query(
    `INSERT INTO otp_requests (phone, otp_hash, expires_at, ip_address, sms_response)
     VALUES (?, ?, NOW() + INTERVAL ${TTL_MIN} MINUTE, ?, ?)`,
    [phone, hash(otp, phone), ip, JSON.stringify(sms).slice(0, 1000)]);
}

export async function checkOtp(phone, otp) {
  const [rows] = await pool.query(
    `SELECT * FROM otp_requests WHERE phone=? AND verified=0 AND expires_at > NOW()
     ORDER BY id DESC LIMIT 1`, [phone]);
  const row = rows[0];
  if (!row) { const e = new Error('OTP expired. Please request a new one.'); e.status = 400; throw e; }
  if (row.attempts >= MAX_ATTEMPTS) { const e = new Error('Too many wrong attempts. Request a new OTP.'); e.status = 429; throw e; }
  await pool.query('UPDATE otp_requests SET attempts = attempts + 1 WHERE id=?', [row.id]);
  const a = Buffer.from(hash(String(otp), phone)), b = Buffer.from(row.otp_hash);
  if (!crypto.timingSafeEqual(a, b)) { const e = new Error('Incorrect OTP. Please try again.'); e.status = 400; throw e; }
  await pool.query('UPDATE otp_requests SET verified=1 WHERE id=?', [row.id]);
  return true;
}

export const signToken = (leadId, phone) =>
  jwt.sign({ leadId, phone }, process.env.JWT_SECRET, { expiresIn: '2h' });
export const readToken = (t) => jwt.verify(t, process.env.JWT_SECRET);

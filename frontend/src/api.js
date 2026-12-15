import { API } from './config.js';

async function post(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
export const sendOtp = (p) => post('/otp/send', p);
export const verifyOtp = (p) => post('/otp/verify', p);
export const submitLead = (p) => post('/leads/submit', p);

export async function uploadVoice(token, blob) {
  const res = await fetch(`${API}/leads/voice`, {
    method: 'POST',
    headers: { 'Content-Type': blob.type, Authorization: `Bearer ${token}` },
    body: blob,
  });
  if (!res.ok) throw new Error('Voice upload failed');
  return res.json();
}

export function readUtm() {
  const q = new URLSearchParams(location.search);
  const o = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((k) => q.get(k) && (o[k] = q.get(k)));
  return o;
}

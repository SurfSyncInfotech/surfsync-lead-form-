import 'dotenv/config';

const e = process.env;

export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
}

export async function sendSms(localPhone, text) {
  if (e.SMS_MOCK === 'true') {
    console.log(`[SMS MOCK] to ${localPhone}: ${text}`);
    return { mock: true };
  }
  const params = new URLSearchParams({
    username: e.SMS_API_USERNAME,
    password: e.SMS_API_PASSWORD,
    unicode: e.SMS_UNICODE || 'false',
    from: e.SMS_SENDER_ID,
    to: `${e.SMS_COUNTRY_CODE || '91'}${localPhone}`,
    text,
    dltContentId: e.SMS_DLT_CONTENT_ID,
    dltPrincipalEntityId: e.SMS_DLT_PEID,
    dltTelemarketerId: e.SMS_DLT_TELEMARKETER_ID,
  });
  const base = e.SMS_API_BASE_URL.replace(/\/$/, '');
  const url = `${base}/api/v1/send`;
  let res;
  if ((e.SMS_API_MODE || 'get') === 'get') {
    res = await fetch(`${url}?${params}`);
  } else {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });
  }
  const body = await res.text();
  if (!res.ok) throw new Error(`SMS gateway HTTP ${res.status}: ${body.slice(0, 300)}`);
  if (/error|invalid|fail|denied/i.test(body) && !/"?state"?\s*:\s*"?SUBMITTED/i.test(body)) {
    throw new Error(`SMS gateway rejected: ${body.slice(0, 300)}`);
  }
  if (e.SMS_LOG_OTP === 'true') console.log(`[SMS] to ${localPhone} | gateway: ${body.slice(0, 300)}`);
  return { body };
}

export function otpText(otp) {
  const tpl = e.SMS_OTP_TEMPLATE;
  if (!tpl) throw new Error('SMS_OTP_TEMPLATE is not set (needs the DLT-approved template text)');
  return tpl.replaceAll('{OTP}', otp).replaceAll('{MIN}', String(process.env.OTP_VALID_MINUTES || 10));
}

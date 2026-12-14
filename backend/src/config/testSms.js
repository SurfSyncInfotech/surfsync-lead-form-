import 'dotenv/config';
import { sendSms, otpText, normalizePhone } from '../services/sms.js';
const phone = normalizePhone(process.argv[2]);
if (!phone) { console.error('Usage: npm run test:sms -- <10-digit mobile>'); process.exit(1); }
const out = await sendSms(phone, otpText('123456'));
console.log('Gateway response:', out);

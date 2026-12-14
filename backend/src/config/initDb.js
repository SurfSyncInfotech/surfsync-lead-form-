import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.resolve(dir, '../../../database/schema.sql'), 'utf8');
const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST),
  multipleStatements: true,
});
await conn.query(sql);
console.log('Database schema ready.');
await conn.end();

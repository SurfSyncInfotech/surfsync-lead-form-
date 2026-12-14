import mysql from 'mysql2/promise';
import 'dotenv/config';

// MySQL 8.4 (caching_sha2_password) needs the server RSA key on non-TLS links.
// Safe only when the DB is on this same machine (loopback), so enable it just then.
export const localDb = ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST);

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  allowPublicKeyRetrieval: localDb,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: false,
});

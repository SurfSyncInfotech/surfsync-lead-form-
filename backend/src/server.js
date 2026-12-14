import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import api from './routes/api.js';
import { generalLimiter } from './middleware/limits.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN?.split(',') }));
app.use(express.json({ limit: '50kb' }));
app.use('/api', generalLimiter, api);
app.use((_q, res) => res.status(404).json({ error: 'Not found' }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`SurfSync API on http://localhost:${port}`));

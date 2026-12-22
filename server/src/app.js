import express from 'express';
import auth from './routes/auth.js';
import incidents from './routes/incidents.js';
import { requireAuth } from './middleware/requireAuth.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(express.json());
app.use('/api/auth', auth);
app.use('/api/incidents', requireAuth, incidents);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);
export default app;

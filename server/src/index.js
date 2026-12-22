import mongoose from 'mongoose';
import app from './app.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));

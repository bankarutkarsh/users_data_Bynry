const dotenv = require('dotenv');
dotenv.config(); // FIRST, before any file reads process.env

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const { requireAuth } = require('./middleware/auth');
const routes = require('./Routes/routes');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    optionsSuccessStatus: 200,
  })
);
app.use(express.json()); // replaces body-parser, so you can remove that package

app.get('/health', (req, res) => res.json({ ok: true })); // public
app.get('/me', requireAuth, (req, res) => res.json(req.user)); // name and roles
app.use('/', routes);

const PORT = process.env.PORT || 5500;
const hostname = 'localhost';

mongoose
  .connect(process.env.ATLAS_URL)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection failed:', err.message));

app.listen(PORT, hostname, () => {
  console.log(`Server is running at ${hostname}: ${PORT}`);
});
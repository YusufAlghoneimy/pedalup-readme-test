require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

pool.query('SELECT NOW()') // fail fast if the database is unreachable
  .then(() => app.listen(process.env.PORT, () => console.log(`API on :${process.env.PORT}`)))
  .catch((err) => { console.error('DB connection failed:', err.message); process.exit(1); });

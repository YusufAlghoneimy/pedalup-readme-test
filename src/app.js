const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());        // read JSON request bodies into req.body
app.use('/api', routes);        // every endpoint starts with /api
app.use((req, res) => res.status(404).json({ error: 'Route not found' })); // unknown URL
app.use(errorHandler);          // must be last: catches every error

module.exports = app;

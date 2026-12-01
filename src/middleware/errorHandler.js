// Turns any thrown error into a JSON response with the right status code.
function errorHandler(err, req, res, next) {
  if (err.status) {                                   // HttpError, or bad JSON body (400)
    return res.status(err.status).json({ error: err.message });
  }
  if (err.code === '23505') return res.status(409).json({ error: 'Already exists' });           // UNIQUE broken
  if (err.code === '23503') return res.status(400).json({ error: 'Referenced row not found' });  // FK broken
  if (err.code === '22P02') return res.status(400).json({ error: 'Invalid input (e.g. id must be a number)' }); // bad number/format
  if (err.code === '23514') return res.status(400).json({ error: 'Value not allowed' });         // CHECK broken
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;

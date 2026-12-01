const authService = require('../services/auth.service');

async function register(req, res) {
  const rider = await authService.register(req.body);
  res.status(201).json(rider);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.json(result);
}

module.exports = { register, login };

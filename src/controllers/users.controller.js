const userService = require('../services/users.service');

async function getMe(req, res) {
  res.json(await userService.getProfile(req.user.id, req.user.role));
}

async function updateMe(req, res) {
  res.json(await userService.updateProfile(req.user.id, req.body));
}

async function getStats(req, res) {
  res.json(await userService.getStats(req.user.id));
}

module.exports = { getMe, updateMe, getStats };

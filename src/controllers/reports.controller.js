const reportService = require('../services/reports.service');

async function create(req, res) {
  const report = await reportService.create(req.user.id, req.body);
  res.status(201).json(report);
}

async function list(req, res) {
  res.json(await reportService.list(req.query));     // ?status=open
}

async function fleetStats(req, res) {
  res.json(await reportService.fleetStats());
}

module.exports = { create, list, fleetStats };

const stationService = require('../services/stations.service');

async function list(req, res) {
  res.json(await stationService.listWithOccupancy());
}

async function create(req, res) {
  const station = await stationService.create(req.body);
  res.status(201).json(station);
}

module.exports = { list, create };

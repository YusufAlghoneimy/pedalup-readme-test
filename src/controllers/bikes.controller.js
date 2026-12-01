const bikeService = require('../services/bikes.service');

async function list(req, res) {
  res.json(await bikeService.list(req.query));       // ?status=available&station_id=1
}

async function create(req, res) {
  const bike = await bikeService.create(req.body);
  res.status(201).json(bike);
}

async function setStatus(req, res) {
  const bike = await bikeService.setStatus(Number(req.params.id), req.body.status);
  res.json(bike);
}

async function unlock(req, res) {
  const result = await bikeService.unlockAndStartTrip(Number(req.params.id), req.user.id, req.body.qr_payload);
  res.status(201).json(result);
}

async function lockStatus(req, res) {
  res.json(await bikeService.getLockStatus(Number(req.params.id)));
}

async function reportLocation(req, res) {
  res.json(await bikeService.updateLocation(Number(req.params.id), req.body));
}

async function getLocation(req, res) {
  res.json(await bikeService.getLocation(Number(req.params.id)));
}

module.exports = { list, create, setStatus, unlock, lockStatus, reportLocation, getLocation };

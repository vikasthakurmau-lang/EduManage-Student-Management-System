const express = require('express');

function makeRouter(model, allowedFields) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const rows = await model.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    res.json(rows);
  });

  router.post('/', async (req, res) => {
    const data = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) data[field] = req.body[field];
    }
    const row = await model.create({ data });
    res.status(201).json(row);
  });

  return router;
}
module.exports = makeRouter;

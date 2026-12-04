
const express = require('express');

function makeRouter(model, allowedFields) {
  const router = express.Router();

  const dateFields = [
    'date',
    'dateOfBirth',
    'examDate',
    'dueDate',
    'paidAt'
  ];

  const numberFields = ['maxMarks', 'amount'];

  function prepareData(body) {
    const data = {};

    for (const field of allowedFields) {
      if (body[field] === undefined) continue;

      let value = body[field];

      if (dateFields.includes(field)) {
        if (value === '' || value === null) {
          value = null;
        } else {
          value = new Date(value);

          if (Number.isNaN(value.getTime())) {
            throw new Error(`Invalid date for ${field}`);
          }
        }
      }

      if (numberFields.includes(field)) {
        value = Number(value);

        if (!Number.isFinite(value)) {
          throw new Error(`Invalid number for ${field}`);
        }
      }

      data[field] = value;
    }

    return data;
  }

  router.get('/', async (req, res) => {
    const rows = await model.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100
    });

    res.json(rows);
  });

  router.get('/:id', async (req, res) => {
    const row = await model.findUnique({
      where: { id: req.params.id }
    });

    if (!row) {
      return res.status(404).json({
        message: 'Record not found'
      });
    }

    res.json(row);
  });

  router.post('/', async (req, res) => {
    const data = prepareData(req.body);

    const row = await model.create({ data });

    res.status(201).json(row);
  });

  router.put('/:id', async (req, res) => {
    const data = prepareData(req.body);

    const row = await model.update({
      where: { id: req.params.id },
      data
    });

    res.json(row);
  });

  router.patch('/:id', async (req, res) => {
    const data = prepareData(req.body);

    const row = await model.update({
      where: { id: req.params.id },
      data
    });

    res.json(row);
  });

  router.delete('/:id', async (req, res) => {
    await model.delete({
      where: { id: req.params.id }
    });

    res.json({
      message: 'Record deleted successfully'
    });
  });

  return router;
}

module.exports = makeRouter;

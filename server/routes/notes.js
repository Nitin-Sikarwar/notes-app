const express = require('express');
const {
  create,
  getAll,
  getById,
  update,
  remove,
  restore,
  pin,
  getTags
} = require('../controllers/noteController');
const { validateNote } = require('../middleware/validation');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/')
  .get(getAll)
  .post(validateNote, create);

router.get('/tags', getTags);

router.route('/:id')
  .get(getById)
  .put(validateNote, update)
  .delete(remove);

router.put('/:id/restore', restore);
router.put('/:id/pin', pin);

module.exports = router;
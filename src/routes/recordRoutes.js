const express = require('express');
const { createRecord, getRecords, updateRecord, deleteRecord } = require('../controllers/recordController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { createRecordSchema, updateRecordSchema } = require('../validators/recordValidator');

const router = express.Router();

router.post('/', protect, requireRole('admin', 'analyst'), validate(createRecordSchema), createRecord);
router.get('/', protect, requireRole('admin', 'analyst', 'viewer'), getRecords);
router.put('/:id', protect, requireRole('admin', 'analyst'), validate(updateRecordSchema), updateRecord);
router.delete('/:id', protect, requireRole('admin'), deleteRecord);

module.exports = router;

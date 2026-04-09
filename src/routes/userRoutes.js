const express = require('express');
const { getUsers, getUser } = require('../controllers/userController');
const { requireRole } = require('../middleware/roleMiddleware');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, requireRole('admin'), getUsers);
router.get('/:id', protect, requireRole('admin', 'user'), getUser);

module.exports = router;

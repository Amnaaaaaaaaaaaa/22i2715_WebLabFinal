const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  borrowBook,
  getBorrows,
  returnBook,
  renewBorrow,
  getOverdueBorrows,
} = require('../controllers/borrowController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

// GET /api/borrow/overdue — librarian, admin
// NOTE: must be defined BEFORE /:id routes to avoid conflict
router.get('/overdue', protect, authorize('librarian', 'admin'), getOverdueBorrows);

// POST /api/borrow — member only
router.post(
  '/',
  protect,
  authorize('member'),
  [body('bookId').notEmpty().withMessage('bookId is required')],
  handleValidationErrors,
  borrowBook
);

// GET /api/borrow — member sees own, librarian sees all
router.get('/', protect, authorize('member', 'librarian'), getBorrows);

// PATCH /api/borrow/:id/return — member, librarian
router.patch('/:id/return', protect, authorize('member', 'librarian'), returnBook);

// PATCH /api/borrow/:id/renew — member only
router.patch('/:id/renew', protect, authorize('member'), renewBorrow);

module.exports = router;

const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

// Default borrow period in days
const BORROW_DAYS = 14;
const RENEW_DAYS = 7;
const MAX_RENEWALS = 2;

/**
 * POST /api/borrow
 * Member — borrow a book
 */
const borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'No copies available for borrowing.' });
    }

    // Prevent duplicate active borrow of the same book by same member
    const existingBorrow = await Borrow.findOne({
      member: req.user._id,
      book: bookId,
      status: 'active',
    });
    if (existingBorrow) {
      return res.status(400).json({ message: 'You already have an active borrow for this book.' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

    const borrow = await Borrow.create({
      member: req.user._id,
      book: bookId,
      dueDate,
    });

    // Decrement available copies
    book.availableCopies -= 1;
    await book.save();

    await borrow.populate('book', 'title author isbn');

    res.status(201).json({ message: 'Book borrowed successfully.', borrow });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * GET /api/borrow
 * Member — view own borrow history
 * Librarian — view all borrow records
 */
const getBorrows = async (req, res) => {
  try {
    let query = {};

    // Members only see their own records
    if (req.user.role === 'member') {
      query.member = req.user._id;
    }

    const borrows = await Borrow.find(query)
      .populate('member', 'name email')
      .populate('book', 'title author isbn')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: borrows.length, borrows });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PATCH /api/borrow/:id/return
 * Member, Librarian — return a borrowed book
 */
const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found.' });
    }

    // Members can only return their own borrows
    if (req.user.role === 'member' && borrow.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to return this borrow.' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'This book has already been returned.' });
    }

    borrow.status = 'returned';
    borrow.returnDate = new Date();
    await borrow.save();

    // Increment available copies
    await Book.findByIdAndUpdate(borrow.book, { $inc: { availableCopies: 1 } });

    res.status(200).json({ message: 'Book returned successfully.', borrow });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PATCH /api/borrow/:id/renew
 * Member — renew a borrow (max 2 times)
 */
const renewBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found.' });
    }

    // Only the borrowing member can renew
    if (borrow.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to renew this borrow.' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Cannot renew a returned book.' });
    }

    if (borrow.renewCount >= MAX_RENEWALS) {
      return res.status(400).json({ message: `Maximum renewals (${MAX_RENEWALS}) reached.` });
    }

    // Extend due date from current due date
    const newDueDate = new Date(borrow.dueDate);
    newDueDate.setDate(newDueDate.getDate() + RENEW_DAYS);

    borrow.dueDate = newDueDate;
    borrow.renewCount += 1;
    borrow.status = 'active';
    await borrow.save();

    res.status(200).json({
      message: `Book renewed successfully. Renewals used: ${borrow.renewCount}/${MAX_RENEWALS}.`,
      borrow,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * GET /api/borrow/overdue
 * Librarian, Admin — view all overdue borrowings
 */
const getOverdueBorrows = async (req, res) => {
  try {
    const now = new Date();

    // Update status of overdue records first
    await Borrow.updateMany(
      { status: 'active', dueDate: { $lt: now } },
      { status: 'overdue' }
    );

    const overdue = await Borrow.find({ status: 'overdue' })
      .populate('member', 'name email phone')
      .populate('book', 'title author isbn')
      .sort({ dueDate: 1 });

    res.status(200).json({ count: overdue.length, overdue });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { borrowBook, getBorrows, returnBook, renewBorrow, getOverdueBorrows };

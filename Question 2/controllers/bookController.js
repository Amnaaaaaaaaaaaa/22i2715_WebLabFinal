const Book = require('../models/Book');

/**
 * GET /api/books
 * All roles — search and list books with optional query params
 * Query: ?search=keyword&genre=fiction&page=1&limit=10
 */
const getBooks = async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 10 } = req.query;
    const query = {};

    // Text search on title/author/genre
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ];
    }

    if (genre) {
      query.genre = { $regex: genre, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(query);
    const books = await Book.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });

    res.status(200).json({
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      books,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * POST /api/catalog
 * Librarian, Admin — add a new book
 */
const addBook = async (req, res) => {
  try {
    const { title, author, isbn, genre, description, totalCopies, publishedYear, publisher } = req.body;

    // Check for duplicate ISBN
    const existing = await Book.findOne({ isbn });
    if (existing) {
      return res.status(400).json({ message: 'A book with this ISBN already exists.' });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      description,
      totalCopies,
      availableCopies: totalCopies,
      publishedYear,
      publisher,
    });

    res.status(201).json({ message: 'Book added successfully.', book });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PATCH /api/catalog/:id
 * Librarian, Admin — update book details
 */
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const allowedFields = ['title', 'author', 'genre', 'description', 'publishedYear', 'publisher', 'totalCopies'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) book[field] = req.body[field];
    });

    // Adjust available copies if total copies changed
    if (req.body.totalCopies !== undefined) {
      const diff = req.body.totalCopies - book.totalCopies;
      book.availableCopies = Math.max(0, book.availableCopies + diff);
      book.totalCopies = req.body.totalCopies;
    }

    await book.save();
    res.status(200).json({ message: 'Book updated successfully.', book });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * DELETE /api/catalog/:id
 * Admin only — delete a book
 */
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    res.status(200).json({ message: 'Book deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getBooks, addBook, updateBook, deleteBook };

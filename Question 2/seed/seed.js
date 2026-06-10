/**
 * Seed Script — PageTurner Inc. Library Management System
 * --------------------------------------------------------
 * Creates the required admin and librarian accounts,
 * plus sample books for testing.
 *
 * Usage: node seed/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');

const connectDB = require('../config/db');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@library.com',
    password: 'Admin@1234',
    role: 'admin',
    isActive: true,
  },
  {
    name: 'Librarian User',
    email: 'librarian@library.com',
    password: 'Lib@1234',
    role: 'librarian',
    isActive: true,
  },
];

const seedBooks = [
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0743273565',
    genre: 'Classic Fiction',
    description: 'A story of the fabulously wealthy Jay Gatsby and his love for Daisy Buchanan.',
    totalCopies: 5,
    availableCopies: 5,
    publishedYear: 1925,
    publisher: 'Scribner',
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0061935466',
    genre: 'Classic Fiction',
    description: 'A classic of modern American literature dealing with race and morality.',
    totalCopies: 4,
    availableCopies: 4,
    publishedYear: 1960,
    publisher: 'HarperCollins',
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    genre: 'Technology',
    description: 'A handbook of agile software craftsmanship.',
    totalCopies: 3,
    availableCopies: 3,
    publishedYear: 2008,
    publisher: 'Prentice Hall',
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    isbn: '978-0062315007',
    genre: 'Fiction',
    description: 'A magical story about following your dreams.',
    totalCopies: 6,
    availableCopies: 6,
    publishedYear: 1988,
    publisher: 'HarperOne',
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0451524935',
    genre: 'Dystopian Fiction',
    description: 'A chilling portrayal of a totalitarian society.',
    totalCopies: 4,
    availableCopies: 4,
    publishedYear: 1949,
    publisher: 'Signet Classic',
  },
];

const seed = async () => {
  await connectDB();
  console.log('🌱 Starting seed...');

  try {
    // Clear existing data
    await User.deleteMany({ role: { $in: ['admin', 'librarian'] } });
    await Book.deleteMany({});
    console.log('🗑️  Cleared existing admin/librarian accounts and books.');

    // Create users
    for (const userData of seedUsers) {
      await User.create(userData);
      console.log(`✅ Created ${userData.role}: ${userData.email}`);
    }

    // Create books
    await Book.insertMany(seedBooks);
    console.log(`📚 Inserted ${seedBooks.length} sample books.`);

    console.log('\n✨ Seed completed successfully!\n');
    console.log('Pre-seeded accounts:');
    console.log('  Admin     → admin@library.com       / Admin@1234');
    console.log('  Librarian → librarian@library.com   / Lib@1234');
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();

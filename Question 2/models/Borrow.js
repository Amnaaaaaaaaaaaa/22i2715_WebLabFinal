const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    borrowDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'returned', 'overdue'],
      default: 'active',
    },
    renewCount: {
      type: Number,
      default: 0,
      max: [2, 'Maximum 2 renewals allowed'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Borrow', borrowSchema);

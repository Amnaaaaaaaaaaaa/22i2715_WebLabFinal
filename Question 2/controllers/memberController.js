const User = require('../models/User');

/**
 * GET /api/members
 * Librarian, Admin — view all members
 */
const getAllMembers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { role: 'member' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const members = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      members,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PATCH /api/members/:id/status
 * Admin only — suspend or activate a member
 * Body: { isActive: true | false }
 */
const updateMemberStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean value (true or false).' });
    }

    const member = await User.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found.' });
    }

    // Prevent admin from suspending themselves or other admins
    if (member.role === 'admin') {
      return res.status(403).json({ message: 'Cannot modify admin account status.' });
    }

    member.isActive = isActive;
    await member.save();

    const statusText = isActive ? 'activated' : 'suspended';
    res.status(200).json({
      message: `Member account ${statusText} successfully.`,
      member: {
        id: member._id,
        name: member.name,
        email: member.email,
        isActive: member.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getAllMembers, updateMemberStatus };

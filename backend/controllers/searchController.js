const Post = require('../models/Post');
const User = require('../models/User');

// @desc    Global search
// @route   GET /api/search
// @access  Public
exports.globalSearch = async (req, res) => {
  try {
    const { q, type, limit = 10, page = 1 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchRegex = new RegExp(q, 'i');
    const skip = (page - 1) * limit;

    let results = {};
    let total = 0;

    switch (type) {
      case 'posts':
        const [posts, postsTotal] = await Promise.all([
          Post.find({
            $or: [
              { title: { $regex: searchRegex } },
              { content: { $regex: searchRegex } }
            ]
          })
            .populate('user', 'name email')
            .skip(skip)
            .limit(parseInt(limit))
            .sort('-createdAt'),
          Post.countDocuments({
            $or: [
              { title: { $regex: searchRegex } },
              { content: { $regex: searchRegex } }
            ]
          })
        ]);

        results.posts = posts;
        total = postsTotal;
        break;

      case 'users':
        const [users, usersTotal] = await Promise.all([
          User.find({
            $or: [
              { name: { $regex: searchRegex } },
              { email: { $regex: searchRegex } }
            ]
          })
            .select('-password')
            .skip(skip)
            .limit(parseInt(limit))
            .sort('name'),
          User.countDocuments({
            $or: [
              { name: { $regex: searchRegex } },
              { email: { $regex: searchRegex } }
            ]
          })
        ]);

        results.users = users;
        total = usersTotal;
        break;

      default:
        // Search both posts and users
        const [postsAll, usersAll] = await Promise.all([
          Post.find({
            $or: [
              { title: { $regex: searchRegex } },
              { content: { $regex: searchRegex } }
            ]
          })
            .populate('user', 'name email')
            .limit(parseInt(limit) / 2)
            .sort('-createdAt'),
          User.find({
            $or: [
              { name: { $regex: searchRegex } },
              { email: { $regex: searchRegex } }
            ]
          })
            .select('-password')
            .limit(parseInt(limit) / 2)
            .sort('name')
        ]);

        results.posts = postsAll;
        results.users = usersAll;
        total = postsAll.length + usersAll.length;
    }

    res.json({
      success: true,
      query: q,
      type: type || 'all',
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      results
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
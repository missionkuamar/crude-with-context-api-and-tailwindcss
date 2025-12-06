const Post = require('../models/Post');
const cloudinary = require('../config/cloudinary');
const stream = require('stream');
const Post = require('../models/Post');
const APIFeatures = require('../utils/paginate');

// Helper function to upload to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'mern_posts',
        transformation: [{ width: 500, height: 500, crop: 'limit' }]
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    const bufferStream = new stream.PassThrough();
    bufferStream.end(buffer);
    bufferStream.pipe(uploadStream);
  });
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
exports.createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    
    const postData = {
      title,
      content,
      user: req.user.id
    };

    // If image was uploaded
    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        postData.image = {
          public_id: result.public_id,
          url: result.secure_url
        };
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Image upload failed'
        });
      }
    }

    const post = await Post.create(postData);

    res.status(201).json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('user', 'name email').sort('-createdAt');
    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'name email');
    
    if (!post) {
      return res.status(404).json({ 
        success: false,
        message: 'Post not found' 
      });
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
exports.updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ 
        success: false,
        message: 'Post not found' 
      });
    }

    // Check ownership
    if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized to update this post' 
      });
    }

    // Update post data
    const updatedData = {
      title: req.body.title || post.title,
      content: req.body.content || post.content,
      updatedAt: Date.now()
    };

    // If new image was uploaded
    if (req.file) {
      // Delete old image from Cloudinary if exists
      if (post.image && post.image.public_id) {
        try {
          await cloudinary.uploader.destroy(post.image.public_id);
        } catch (cloudinaryError) {
          console.error('Cloudinary delete error:', cloudinaryError);
        }
      }
      
      // Upload new image
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        updatedData.image = {
          public_id: result.public_id,
          url: result.secure_url
        };
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Image upload failed'
        });
      }
    }

    post = await Post.findByIdAndUpdate(
      req.params.id, 
      updatedData, 
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ 
        success: false,
        message: 'Post not found' 
      });
    }

    // Check ownership
    if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized to delete this post' 
      });
    }

    // Delete image from Cloudinary if exists
    if (post.image && post.image.public_id) {
      try {
        await cloudinary.uploader.destroy(post.image.public_id);
      } catch (cloudinaryError) {
        console.error('Cloudinary delete error:', cloudinaryError);
      }
    }

    await post.deleteOne();

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};



// @desc    Get all posts with pagination
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
  try {
    const features = new APIFeatures(Post.find().populate('user', 'name email'), req.query)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();

    const posts = await features.query;
    const total = await Post.countDocuments(features.query._conditions);

    res.json({
      success: true,
      count: posts.length,
      total,
      totalPages: Math.ceil(total / (req.query.limit || 10)),
      currentPage: parseInt(req.query.page) || 1,
      data: posts
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};
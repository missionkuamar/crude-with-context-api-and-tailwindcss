const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');
const Post = require('../../models/Post');

describe('Post Controller Unit Tests', () => {
  let token;
  let userId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create test user and get token
    const user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    userId = user._id;

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    token = loginResponse.body.token;
  });

  describe('POST /api/posts', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'This is a test post content'
      };

      const response = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send(postData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', postData.title);
      expect(response.body.data).toHaveProperty('content', postData.content);
      expect(response.body.data.user).toBe(userId.toString());
    });

    it('should not create post without authentication', async () => {
      const response = await request(app)
        .post('/api/posts')
        .send({
          title: 'Test Post',
          content: 'Test content'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/posts', () => {
    beforeEach(async () => {
      // Create test posts
      await Post.create([
        {
          title: 'First Post',
          content: 'Content 1',
          user: userId
        },
        {
          title: 'Second Post',
          content: 'Content 2',
          user: userId
        }
      ]);
    });

    it('should get all posts', async () => {
      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data).toHaveLength(2);
    });

    it('should paginate posts', async () => {
      const response = await request(app)
        .get('/api/posts?page=1&limit=1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.totalPages).toBe(2);
    });

    it('should search posts', async () => {
      const response = await request(app)
        .get('/api/posts?search=First')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data[0].title).toBe('First Post');
    });
  });

  describe('PUT /api/posts/:id', () => {
    let postId;

    beforeEach(async () => {
      const post = await Post.create({
        title: 'Original Title',
        content: 'Original Content',
        user: userId
      });

      postId = post._id;
    });

    it('should update post', async () => {
      const updateData = {
        title: 'Updated Title',
        content: 'Updated Content'
      };

      const response = await request(app)
        .put(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', updateData.title);
      expect(response.body.data).toHaveProperty('content', updateData.content);
    });

    it('should not update other users posts', async () => {
      // Create another user
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123'
      });

      const otherUserPost = await Post.create({
        title: 'Other User Post',
        content: 'Content',
        user: otherUser._id
      });

      const response = await request(app)
        .put(`/api/posts/${otherUserPost._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Try to update'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    let postId;

    beforeEach(async () => {
      const post = await Post.create({
        title: 'Post to Delete',
        content: 'Content',
        user: userId
      });

      postId = post._id;
    });

    it('should delete post', async () => {
      const response = await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');

      // Verify post is deleted
      const deletedPost = await Post.findById(postId);
      expect(deletedPost).toBeNull();
    });
  });
});
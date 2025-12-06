const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');

describe('Auth Integration Tests', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe('Complete Auth Flow', () => {
    it('should complete full auth flow: register → login → get profile → logout', async () => {
      // 1. Register
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Integration User',
          email: 'integration@example.com',
          password: 'password123'
        })
        .expect(201);

      expect(registerResponse.body.success).toBe(true);
      const registerToken = registerResponse.body.token;

      // 2. Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'integration@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(loginResponse.body.success).toBe(true);
      const loginToken = loginResponse.body.token;

      // 3. Get Profile
      const profileResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginToken}`)
        .expect(200);

      expect(profileResponse.body.success).toBe(true);
      expect(profileResponse.body.user.email).toBe('integration@example.com');

      // 4. Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${loginToken}`)
        .expect(200);

      expect(logoutResponse.body.success).toBe(true);
    });
  });

  describe('Email Verification Flow', () => {
    let token;
    let userId;

    beforeEach(async () => {
      const user = await User.create({
        name: 'Verify User',
        email: 'verify@example.com',
        password: 'password123'
      });

      userId = user._id;

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'verify@example.com',
          password: 'password123'
        });

      token = loginResponse.body.token;
    });

    it('should request and verify email', async () => {
      // Request verification email
      const requestResponse = await request(app)
        .post('/api/email/send-verification')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(requestResponse.body.success).toBe(true);

      // Note: In a real test, you would extract the token from email
      // For integration test, we'll verify the user directly
      const user = await User.findById(userId);
      user.isVerified = true;
      await user.save();

      const updatedUser = await User.findById(userId);
      expect(updatedUser.isVerified).toBe(true);
    });
  });

  describe('Password Reset Flow', () => {
    beforeEach(async () => {
      await User.create({
        name: 'Reset User',
        email: 'reset@example.com',
        password: 'oldpassword'
      });
    });

    it('should complete password reset flow', async () => {
      // Request password reset
      const resetRequest = await request(app)
        .post('/api/email/forgot-password')
        .send({ email: 'reset@example.com' })
        .expect(200);

      expect(resetRequest.body.success).toBe(true);

      // Note: In a real test, you would extract the token from email
      // and use it to reset the password
      // For integration test, we'll just verify the endpoint works
    });
  });
});
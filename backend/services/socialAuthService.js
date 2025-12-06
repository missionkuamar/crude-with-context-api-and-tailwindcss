const axios = require('axios');
const crypto = require('crypto');
const User = require('../models/User');
const OAuth = require('../models/OAuth');
const { generateTokens } = require('../utils/generateToken');

class SocialAuthService {
  // Google OAuth
  static async googleAuth(code) {
    try {
      // Exchange code for tokens
      const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code'
      });

      const { access_token, id_token } = tokenResponse.data;

      // Get user info from Google
      const userInfoResponse = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` }
      });

      const { sub: providerId, email, name, picture } = userInfoResponse.data;

      return await this.handleSocialUser({
        provider: 'google',
        providerId,
        email,
        name,
        picture,
        accessToken: access_token,
        idToken: id_token
      });
    } catch (error) {
      console.error('Google auth error:', error.response?.data || error.message);
      throw new Error('Google authentication failed');
    }
  }

  // Facebook OAuth
  static async facebookAuth(code) {
    try {
      // Exchange code for access token
      const tokenResponse = await axios.get('https://graph.facebook.com/v12.0/oauth/access_token', {
        params: {
          client_id: process.env.FACEBOOK_CLIENT_ID,
          client_secret: process.env.FACEBOOK_CLIENT_SECRET,
          redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
          code
        }
      });

      const { access_token } = tokenResponse.data;

      // Get user info from Facebook
      const userInfoResponse = await axios.get('https://graph.facebook.com/v12.0/me', {
        params: {
          fields: 'id,name,email,picture',
          access_token
        }
      });

      const { id: providerId, email, name, picture } = userInfoResponse.data;

      return await this.handleSocialUser({
        provider: 'facebook',
        providerId,
        email,
        name,
        picture: picture?.data?.url,
        accessToken: access_token
      });
    } catch (error) {
      console.error('Facebook auth error:', error.response?.data || error.message);
      throw new Error('Facebook authentication failed');
    }
  }

  // GitHub OAuth
  static async githubAuth(code) {
    try {
      // Exchange code for access token
      const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_REDIRECT_URI
      }, {
        headers: { Accept: 'application/json' }
      });

      const { access_token } = tokenResponse.data;

      // Get user info from GitHub
      const userInfoResponse = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${access_token}` }
      });

      const { id: providerId, email, name, avatar_url, login } = userInfoResponse.data;

      return await this.handleSocialUser({
        provider: 'github',
        providerId: providerId.toString(),
        email: email || `${login}@github.com`,
        name: name || login,
        picture: avatar_url,
        accessToken: access_token
      });
    } catch (error) {
      console.error('GitHub auth error:', error.response?.data || error.message);
      throw new Error('GitHub authentication failed');
    }
  }

  // Handle social user (create or update)
  static async handleSocialUser({ provider, providerId, email, name, picture, accessToken, idToken }) {
    // Check if OAuth connection exists
    let oauth = await OAuth.findOne({ provider, providerId });

    let user;

    if (oauth) {
      // Update existing OAuth connection
      oauth.accessToken = accessToken;
      oauth.updatedAt = new Date();
      await oauth.save();

      user = await User.findById(oauth.userId);
    } else {
      // Check if user exists by email
      user = await User.findOne({ email });

      if (!user) {
        // Create new user
        user = await User.create({
          name,
          email,
          password: crypto.randomBytes(16).toString('hex'), // Random password
          isVerified: true, // Social logins are verified by default
          avatar: picture
        });
      }

      // Create OAuth connection
      oauth = await OAuth.create({
        provider,
        providerId,
        userId: user._id,
        accessToken,
        idToken,
        profile: { name, email, picture }
      });
    }

    // Generate tokens
    const { accessToken: jwtAccessToken, refreshToken } = generateTokens(user._id);

    return {
      success: true,
      accessToken: jwtAccessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified
      }
    };
  }

  // Disconnect social account
  static async disconnectSocialAccount(userId, provider) {
    await OAuth.deleteOne({ userId, provider });
    return { success: true, message: `${provider} account disconnected` };
  }

  // Get connected social accounts
  static async getConnectedAccounts(userId) {
    const accounts = await OAuth.find({ userId });
    return accounts.map(acc => ({
      provider: acc.provider,
      connectedAt: acc.createdAt
    }));
  }
}

module.exports = SocialAuthService;
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateTokens = (userId) => {
  // Access token (short-lived)
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
  );

  // Refresh token (long-lived)
  const refreshToken = crypto.randomBytes(40).toString('hex');

  return { accessToken, refreshToken };
};

const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (error) {
    return null;
  }
};

const verifyRefreshToken = async (token, userId) => {
  const tokenDoc = await Token.findOne({
    token,
    userId,
    type: 'refresh',
    used: false,
    expiresAt: { $gt: new Date() }
  });

  return tokenDoc;
};

module.exports = {
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken
};
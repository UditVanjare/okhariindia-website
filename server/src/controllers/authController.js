import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ENV } from '../config/env.js';

const googleOAuthClient = new OAuth2Client();

const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ sub: user._id, role: user.role }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    sameSite: 'lax',
    secure: ENV.NODE_ENV === 'production',
    path: '/',
  };

  res.cookie('accessToken', token, cookieOptions);

  const userData = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses,
  };

  res.status(statusCode).json({
    success: true,
    data: userData,
    token, // Provided for dev/fallback convenience
  });
};

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, phone, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    phone: phone || '',
    passwordHash,
    role: 'customer',
  });

  sendTokenResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.isActive) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  sendTokenResponse(user, 200, res);
});

export const getGoogleConfig = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      clientId: ENV.GOOGLE_CLIENT_ID || '',
    },
  });
});

export const googleAuth = asyncHandler(async (req, res, next) => {
  if (!ENV.GOOGLE_CLIENT_ID) {
    return next(
      new AppError(
        'Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID to server/.env.',
        500
      )
    );
  }

  const { credential, accessToken } = req.body;
  let profile = null;

  if (credential) {
    try {
      const ticket = await googleOAuthClient.verifyIdToken({
        idToken: credential,
        audience: ENV.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      profile = {
        googleId: payload.sub,
        email: payload.email,
        emailVerified: payload.email_verified,
        name: payload.name,
        avatar: payload.picture || '',
      };
    } catch {
      return next(new AppError('Invalid or expired Google credential token.', 401));
    }
  } else if (accessToken) {
    const tokenInfoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!tokenInfoRes.ok) {
      return next(new AppError('Invalid or expired Google access token.', 401));
    }
    const tokenInfo = await tokenInfoRes.json();
    if (tokenInfo.aud !== ENV.GOOGLE_CLIENT_ID) {
      return next(new AppError('Google token audience mismatch.', 401));
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
      return next(new AppError('Failed to fetch Google user profile.', 401));
    }
    const info = await userInfoRes.json();
    profile = {
      googleId: info.sub,
      email: info.email,
      emailVerified: info.email_verified,
      name: info.name,
      avatar: info.picture || '',
    };
  }

  if (!profile?.email || profile.emailVerified === false || profile.emailVerified === 'false') {
    return next(new AppError('A verified Google email address is required.', 400));
  }

  const normalizedEmail = profile.email.toLowerCase().trim();
  let user = await User.findOne({
    $or: [{ googleId: profile.googleId }, { email: normalizedEmail }],
  });

  if (user && !user.isActive) {
    return next(new AppError('This account has been deactivated.', 401));
  }

  if (user) {
    let dirty = false;
    if (!user.googleId) {
      user.googleId = profile.googleId;
      dirty = true;
    }
    if (!user.avatar && profile.avatar) {
      user.avatar = profile.avatar;
      dirty = true;
    }
    if (dirty) {
      await user.save();
    }
    return sendTokenResponse(user, 200, res);
  }

  user = await User.create({
    name: profile.name || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    googleId: profile.googleId,
    authProvider: 'google',
    avatar: profile.avatar || '',
    role: 'customer',
  });

  sendTokenResponse(user, 201, res);
});

export const logout = asyncHandler(async (req, res) => {
  res.cookie('accessToken', 'none', {
    expires: new Date(Date.now() + 1000),
    httpOnly: true,
    sameSite: 'lax',
    secure: ENV.NODE_ENV === 'production',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

export const addAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  } else if (user.addresses.length === 0) {
    req.body.isDefault = true;
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(200).json({
    success: true,
    data: user.addresses,
  });
});

export const deleteAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  user.addresses = user.addresses.filter((addr) => addr._id.toString() !== req.params.addressId);
  await user.save();

  res.status(200).json({
    success: true,
    data: user.addresses,
  });
});


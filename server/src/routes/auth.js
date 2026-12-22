
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

export const passwordWithinByteLimit = (password) =>
  typeof password === 'string' && Buffer.byteLength(password, 'utf8') <= 72;

const sign = (user) =>
  jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

function validate(req, res, next) {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(email)
  ) {
    return res.status(400).json({
      message: 'Enter a valid email'
    });
  }

  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      message: 'Password needs at least 8 characters'
    });
  }

  if (!passwordWithinByteLimit(password)) {
    return res.status(400).json({
      message: 'Password must not exceed 72 bytes'
    });
  }

  next();
}

// Register
router.post('/register', validate, async (req, res) => {
  try {
    const email = req.body.email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const user = await User.create({
      email,
      passwordHash: await bcrypt.hash(req.body.password, 10)
    });

    res.status(201).json({
      token: sign(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    res.status(500).json({
      message: 'Registration failed'
    });
  }
});

// Login
router.post('/login', validate, async (req, res) => {
  try {
    const email = req.body.email.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (
      !user ||
      !(await bcrypt.compare(req.body.password, user.passwordHash))
    ) {
      return res.status(401).json({
        message: 'Wrong email or password'
      });
    }

    res.json({
      token: sign(user)
    });
  } catch (error) {
    res.status(500).json({
      message: 'Login failed'
    });
  }
});

export default router;

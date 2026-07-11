import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/generateToken.js';

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    const trimmedEmail = email.trim().toLowerCase();

    const userExists = await User.findOne({
      email: trimmedEmail,
    });

    if (userExists) {
      return res.status(400).json({
        message: 'User already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error('Register error:', err);

    res.status(500).json({
      message: err.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    console.log('HEADERS:', req.headers);
    console.log('BODY RECEIVED:', req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const trimmedEmail = email.trim().toLowerCase();

    console.log('Attempting login with email:', trimmedEmail);

    const user = await User.findOne({
      email: trimmedEmail,
    });

    if (!user) {
      console.log('User not found:', trimmedEmail);

      return res.status(400).json({
        message: 'User not found',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log('Password mismatch:', trimmedEmail);

      return res.status(400).json({
        message: 'Invalid credentials',
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error('Login error:', err);

    res.status(500).json({
      message: err.message,
    });
  }
};

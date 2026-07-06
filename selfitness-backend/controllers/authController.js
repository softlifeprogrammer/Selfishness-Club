// authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const signUp = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, mobile, address, occupation } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(409).json({ message: 'Username or email already in use' });
    }

    const user = new User({ username, email, password, firstName, lastName, mobile, address, occupation });
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(201).json({ message: 'Account created successfully', token });
  } catch (err) {
    console.error('SignUp error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token });
  } catch (err) {
    console.error('SignIn error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { signUp, signIn };

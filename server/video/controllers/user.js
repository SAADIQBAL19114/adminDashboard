const bcrypt = require('bcrypt');
const User = require('../models/User');

const SALT_ROUNDS = 10;

const handleSignup = async (req, res) => {
  try {
    const { firstName, lastName, email, password, dob, gender } = req.body;

    if (!firstName || !lastName || !email || !password || !dob || !gender) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = new User({
      firstName,
      lastName,
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      dob,
      gender,
      role: 'user',
    });

    await newUser.save();

    // Set session so user is immediately logged in after signup
    req.session.userId    = newUser._id.toString();
    req.session.role      = newUser.role;
    req.session.email     = newUser.email;
    req.session.firstName = newUser.firstName;

    return res.status(201).json({
      message: 'User created!',
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Error during signup' });
  }
};

const handleLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Please use the admin login page to sign in.' });
    }

    req.session.userId    = user._id.toString();
    req.session.role      = user.role;
    req.session.email     = user.email;
    req.session.firstName = user.firstName;

    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Error during login' });
  }
};

module.exports = { handleSignup, handleLogin };

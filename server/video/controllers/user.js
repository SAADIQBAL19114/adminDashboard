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
        requiresPasswordReset: false,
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
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    // Check against temp password first (if a reset is pending)
    let matchedTemp = false;
    if (user.requiresPasswordReset && user.tempPassword) {
      matchedTemp = await bcrypt.compare(password, user.tempPassword);
    }

    // Then check the normal password
    const matchedNormal = await bcrypt.compare(password, user.password);

    if (!matchedTemp && !matchedNormal) {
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
        requiresPasswordReset: user.requiresPasswordReset || false,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Error during login' });
  }
};

const handleSetNewPassword = async (req, res) => {
  try {
    if (!req.session?.userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { tempPassword, newPassword, confirmPassword } = req.body;

    if (!tempPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.session.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.requiresPasswordReset || !user.tempPassword) {
      return res.status(400).json({ message: 'No password reset is pending for this account' });
    }

    const match = await bcrypt.compare(tempPassword, user.tempPassword);
    if (!match) {
      return res.status(400).json({ message: 'Incorrect temporary password' });
    }

    user.password             = await bcrypt.hash(newPassword, SALT_ROUNDS);
    user.tempPassword         = null;
    user.requiresPasswordReset = false;
    await user.save();

    return res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Set password error:', error);
    return res.status(500).json({ message: 'Error updating password' });
  }
};

module.exports = { handleSignup, handleLogin, handleSetNewPassword };

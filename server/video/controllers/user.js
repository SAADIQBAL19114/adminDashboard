const User = require('../models/User');

const handleSignup = async (req, res) => {
  try {
    const { firstName, lastName, email, password, dob, gender } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const newUser = new User({ firstName, lastName, email, password, dob, gender });
    await newUser.save();

    return res.status(201).json({
      message: 'User created!',
      user: {
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        id: newUser._id,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error during signup' });
  }
};

const handleLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    return res.status(200).json({
      message: 'Login successful',
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        id: user._id,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error during login' });
  }
};

module.exports = {
  handleSignup,
  handleLogin,
};

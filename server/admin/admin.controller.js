const bcrypt = require('bcrypt');
const User   = require('../video/models/User');
const log    = require('../utils/activityLogger');

const SALT_ROUNDS = 10;

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    if (!['admin', 'moderator'].includes(user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }

    req.session.userId    = user._id.toString();
    req.session.role      = user.role;
    req.session.email     = user.email;
    req.session.firstName = user.firstName;

    log({ action: 'login', req, details: `${user.role} logged in` });

    return res.json({
      message: 'Login successful',
      user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const logout = (req, res) => {
  log({ action: 'logout', req, details: 'logged out' });
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out successfully' });
  });
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};

const getUsers = async (_req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (role !== 'moderator' && role !== 'user') {
      return res.status(400).json({ message: 'Invalid role. Allowed: moderator, user' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot modify the admin account' });

    const prevRole = user.role;
    user.role = role;
    await user.save();

    log({ action: 'update_role', req, details: `${user.email}: ${prevRole} → ${role}` });

    return res.json({
      message: 'Role updated successfully',
      user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete the admin account' });

    await User.findByIdAndDelete(id);
    log({ action: 'delete_user', req, details: `deleted user ${user.email} (was ${user.role})` });

    return res.json({ message: 'User deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};

const setTempPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { tempPassword } = req.body;

    if (!tempPassword || tempPassword.length < 6) {
      return res.status(400).json({ message: 'Temporary password must be at least 6 characters' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot reset admin password this way' });

    user.tempPassword          = await bcrypt.hash(tempPassword, SALT_ROUNDS);
    user.requiresPasswordReset = true;
    await user.save();

    log({ action: 'reset_password', req, details: `Set temporary password for ${user.email}` });

    return res.json({ message: 'Temporary password set. Share it with the user.' });
  } catch (err) {
    console.error('setTempPassword error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login, logout, getMe, getUsers, updateUserRole, deleteUser, setTempPassword };

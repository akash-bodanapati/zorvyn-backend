const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (userData) => {
    const { name, email, password } = userData;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
        const error = new Error('User already exists');
        error.statusCode = 400;
        throw error;
    }

    // Role assignment (viewer strictly forced on registration to prevent privilege escalation via APIs)
    let roleName = 'viewer';
    let role = await Role.findOne({ name: roleName });
    if (!role) {
        role = await Role.create({ name: roleName, permissions: [] });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role._id
    });

    // Don't return password
    const userObject = user.toObject();
    delete userObject.password;
    
    return userObject;
};

exports.login = async (email, password) => {
    // Find user and explicitly select password and populate role
    const user = await User.findOne({ email }).select('+password').populate('role');
    if (!user) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
    }

    // Generate token
    const payload = {
        userId: user._id,
        role: user.role ? user.role.name : 'viewer'
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '1h'
    });

    const userObject = user.toObject();
    delete userObject.password;

    return { token, user: userObject };
};

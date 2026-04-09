const User = require('../models/User');

exports.createUser = async (userData) => {
    // Put business logic here (e.g., hashing password, validating roles)
    const user = await User.create(userData);
    return user;
};

exports.getAllUsers = async () => {
    const users = await User.find().select('-password');
    return users;
};

exports.getUserById = async (id) => {
    const user = await User.findById(id).select('-password');
    return user;
};

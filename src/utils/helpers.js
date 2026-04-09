exports.formatDate = (date) => {
    return new Date(date).toISOString();
};

exports.generateRandomString = (length = 10) => {
    return Math.random().toString(36).substring(2, length + 2);
};

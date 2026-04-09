const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Mongoose 8.x handles strictQuery change natively and remove deprecated options
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/zorvyn');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;

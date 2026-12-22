import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-interview-coach');
    console.log(`[MongoDB Connected]: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    // Do not crash immediately in dev if mongo isn't up yet, log warning
    console.warn('Please make sure your MongoDB instance or MongoDB Atlas cluster is running and accessible.');
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB Disconnected]');
});

mongoose.connection.on('reconnected', () => {
  console.log('[MongoDB Reconnected]');
});

export default connectDB;

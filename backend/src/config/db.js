import mongoose from 'mongoose';
import config from './index.js';

export const connectDB = async () => {
  try {
    console.log('Mongo URI:', config.mongodb.uri);
    console.log('Node Version:', process.version);

    const conn = await mongoose.connect(config.mongodb.uri);

    console.log('✅ MongoDB Connected:', conn.connection.host);
  } catch (error) {
    console.error('\n========== DATABASE ERROR ==========');
    console.error(error);
    console.error(error.stack);
    console.error('====================================\n');
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  } catch (error) {
    console.error('Error while closing MongoDB connection:');
    console.error(error);
  }
};

import app from '../server/src/app';
import { connectDB } from '../server/src/config/db';
import mongoose from 'mongoose';

let isConnected = false;

export default async function handler(req: any, res: any) {
  if (!isConnected && mongoose.connection.readyState !== 1) {
    await connectDB();
    isConnected = true;
  }
  return app(req, res);
}

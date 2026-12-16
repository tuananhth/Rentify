import mongoose from 'mongoose';
import env from './environment.js'


const connect = async () => {
  try {

    await mongoose.connect(env.MONGODB_URI);
    console.log('connect successfully');

  } catch (error) {
    console.log('connect failure');
    await mongoose.disconnect();
    process.exit(1);
  }

}

export default connect;
// 
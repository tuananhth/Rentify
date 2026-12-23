
import { Queue } from 'bullmq';
import env from '../configs/environment.js';

const reminderJobQueue = new Queue('reminder-job-email', {
  connection: {
    host: env.REDIS_URL,
    port: env.REDIS_PORT,
    db: 0,
    maxRetriesPerRequest: null,
  },
});

export default reminderJobQueue;

//
import reminderJobQueue from "../queues/reminderJobQueue.js";

const reminderJob = async ({ title, email, address, time, id, remindAt }, action = 'add') => {
  const jobId = `booking-${id}`;

  if (action === 'remove') {
    const job = await reminderJobQueue.getJob(jobId);

    if (job) {
      await job.remove();
      console.log('✅ Job removed:', jobId);
    } else {
      console.log('⚠️ Job not found:', jobId);
    }
    return;
  }

  const delay = new Date(remindAt).getTime() - Date.now();
  if (delay <= 0) return;

  const job = await reminderJobQueue.getJob(jobId);
  if (job) {
    await job.remove();
  }

  await reminderJobQueue.add(
    'remind-booking',
    {
      title,
      email,
      address,
      time,
    },
    {
      jobId,
      delay,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: true,
      removeOnFail: true,
    }
  );
};

export default reminderJob;

//
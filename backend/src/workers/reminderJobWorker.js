import { Worker } from 'bullmq';
import redis from '../configs/redis.js';
import { mailer } from '../utils/mailer.js';
import env from '../configs/environment.js';

const reminderJobWorker = new Worker(
  'reminder-job-email',
  async (job) => {
    const { title, address, email, time } = job.data;

    console.log('Sending booking reminder email:', title);

    await mailer.sendMail({
      from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_USERNAME}>`,
      to: email,
      subject: 'Nhắc nhở lịch hẹn xem phòng - Rentify',
      text: `
Xin chào,

Rentify xin gửi đến bạn lời nhắc về lịch hẹn xem phòng sắp diễn ra. Để buổi xem phòng được diễn ra thuận lợi, bạn vui lòng kiểm tra lại thông tin lịch hẹn dưới đây và chủ động sắp xếp thời gian phù hợp.

Thông tin lịch hẹn:

Phòng: ${title}

Địa chỉ: ${address}

Thời gian: ${time}

Rentify hy vọng bạn sẽ có mặt đúng giờ theo lịch hẹn đã xác nhận. Nếu có bất kỳ thay đổi nào về thời gian hoặc không thể tham gia buổi xem phòng, vui lòng chủ động liên hệ với bên liên quan để được hỗ trợ và sắp xếp lại lịch hẹn khi cần thiết.

Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của Rentify. Chúc bạn có một buổi xem phòng thuận lợi và sớm tìm được không gian sống phù hợp!

Trân trọng,
Đội ngũ Rentify
      `,
    });
  },
  {
    connection: redis,
  }
);

// Logging
reminderJobWorker.on('completed', (job) => {
  console.log(`Reminder job ${job.id} completed`);
});

reminderJobWorker.on('failed', (job, err) => {
  console.error(`Reminder job ${job.id} failed`, err);
});

export default reminderJobWorker;
import { CronJob } from 'cron';

// 0 0 0 * * *  -> 00:00:00 mỗi ngày
//'*/10 * * * * *' // mỗi 10 giây
// '0 * * * * *' -> mỗi 1 phút

const appointmentReminderCron = new CronJob(
  '0 */5 * * * *',
  async () => {
    try {
      // Kiểm tra lịch hẹn sắp diễn ra
      // Gửi email nhắc nhở người dùng
      console.log('Running appointment reminder cron...');
    } catch (error) {
      console.error('Appointment reminder cron error:', error);
    }
  },
  null,
  false,
  'Asia/Ho_Chi_Minh'
);

export default appointmentReminderCron;
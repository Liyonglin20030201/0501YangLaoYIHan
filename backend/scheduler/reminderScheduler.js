const schedule = require('node-schedule');
const HealthRecord = require('../models/HealthRecord');

const startReminderScheduler = () => {
  console.log('健康提醒定时任务已启动，每分钟检查一次');
  
  schedule.scheduleJob('* * * * *', async () => {
    try {
      const now = new Date();
      const nowTime = now.getTime();
      
      const records = await HealthRecord.find({
        'reminders.isCompleted': false,
        'reminders.reminderTime': { $lte: now }
      });

      const triggeredReminders = [];
      
      records.forEach(record => {
        if (record.reminders && record.reminders.length > 0) {
          record.reminders.forEach(reminder => {
            if (!reminder.isCompleted) {
              const reminderTime = new Date(reminder.reminderTime).getTime();
              
              const oneMinuteAgo = nowTime - 60 * 1000;
              if (reminderTime <= nowTime && reminderTime > oneMinuteAgo) {
                triggeredReminders.push({
                  userId: record.userId,
                  recordId: record._id,
                  reminderId: reminder._id,
                  type: reminder.type,
                  title: reminder.title,
                  description: reminder.description,
                  reminderTime: reminder.reminderTime
                });
              }
            }
          });
        }
      });

      if (triggeredReminders.length > 0) {
        console.log('========================================');
        console.log(`[${new Date().toLocaleString()}] 触发健康提醒 (${triggeredReminders.length}条)`);
        console.log('========================================');
        
        triggeredReminders.forEach((reminder, index) => {
          console.log(`\n--- 提醒 #${index + 1} ---`);
          console.log(`类型: ${getReminderTypeLabel(reminder.type)}`);
          console.log(`标题: ${reminder.title}`);
          console.log(`内容: ${reminder.description || '无详细描述'}`);
          console.log(`提醒时间: ${new Date(reminder.reminderTime).toLocaleString()}`);
          console.log(`用户ID: ${reminder.userId}`);
        });
        
        console.log('\n========================================\n');
      }
    } catch (error) {
      console.error('健康提醒定时任务执行错误:', error);
    }
  });
};

const getReminderTypeLabel = (type) => {
  const typeMap = {
    medication: '用药提醒',
    checkup: '体检提醒',
    exercise: '运动提醒',
    other: '其他提醒'
  };
  return typeMap[type] || type;
};

module.exports = {
  startReminderScheduler
};

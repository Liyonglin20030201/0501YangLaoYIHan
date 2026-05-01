const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const HealthRecord = require('../models/HealthRecord');
const moment = require('moment');

router.get('/records', auth, async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 10 } = req.query;
    
    let query = { userId: req.user.id };
    
    if (startDate || endDate) {
      query.recordDate = {};
      if (startDate) {
        query.recordDate.$gte = new Date(startDate);
      }
      if (endDate) {
        query.recordDate.$lte = new Date(endDate);
      }
    }

    const total = await HealthRecord.countDocuments(query);
    const records = await HealthRecord.find(query)
      .sort({ recordDate: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取健康记录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/records/today', auth, async (req, res) => {
  try {
    const today = moment().startOf('day');
    const tomorrow = moment(today).add(1, 'day');

    const record = await HealthRecord.findOne({
      userId: req.user.id,
      recordDate: {
        $gte: today.toDate(),
        $lt: tomorrow.toDate()
      }
    });

    res.json({
      success: true,
      data: record || null
    });
  } catch (error) {
    console.error('获取今日健康记录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/records/:id', auth, async (req, res) => {
  try {
    const record = await HealthRecord.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!record) {
      return res.status(404).json({ 
        success: false, 
        message: '健康记录不存在' 
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('获取健康记录详情错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/records', auth, async (req, res) => {
  try {
    const { 
      recordDate, 
      bloodPressure, 
      bloodSugar, 
      heartRate, 
      weight, 
      temperature,
      medications,
      symptoms,
      notes,
      mood,
      appetite,
      sleepQuality
    } = req.body;

    const record = new HealthRecord({
      userId: req.user.id,
      recordDate: recordDate || new Date(),
      bloodPressure,
      bloodSugar,
      heartRate,
      weight,
      temperature,
      medications,
      symptoms,
      notes,
      mood,
      appetite,
      sleepQuality
    });

    await record.save();

    res.status(201).json({
      success: true,
      message: '健康记录创建成功',
      data: record
    });
  } catch (error) {
    console.error('创建健康记录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/records/:id', auth, async (req, res) => {
  try {
    const { 
      bloodPressure, 
      bloodSugar, 
      heartRate, 
      weight, 
      temperature,
      medications,
      symptoms,
      notes,
      mood,
      appetite,
      sleepQuality
    } = req.body;

    const record = await HealthRecord.findOneAndUpdate(
      { 
        _id: req.params.id, 
        userId: req.user.id 
      },
      {
        bloodPressure,
        bloodSugar,
        heartRate,
        weight,
        temperature,
        medications,
        symptoms,
        notes,
        mood,
        appetite,
        sleepQuality
      },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ 
        success: false, 
        message: '健康记录不存在' 
      });
    }

    res.json({
      success: true,
      message: '健康记录更新成功',
      data: record
    });
  } catch (error) {
    console.error('更新健康记录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/reminders', auth, async (req, res) => {
  try {
    const { isCompleted, type } = req.query;
    
    const now = new Date();
    const today = moment().startOf('day');
    const tomorrow = moment(today).add(1, 'day');

    let filter = { userId: req.user.id };
    
    const records = await HealthRecord.find(filter)
      .sort({ recordDate: -1 })
      .limit(30);

    let allReminders = [];
    records.forEach(record => {
      if (record.reminders && record.reminders.length > 0) {
        record.reminders.forEach(reminder => {
          allReminders.push({
            ...reminder.toObject(),
            recordId: record._id,
            recordDate: record.recordDate
          });
        });
      }
    });

    if (type) {
      allReminders = allReminders.filter(r => r.type === type);
    }
    
    if (isCompleted !== undefined) {
      allReminders = allReminders.filter(r => r.isCompleted === (isCompleted === 'true'));
    }

    allReminders.sort((a, b) => new Date(a.reminderTime) - new Date(b.reminderTime));

    res.json({
      success: true,
      data: allReminders
    });
  } catch (error) {
    console.error('获取提醒列表错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/reminders', auth, async (req, res) => {
  try {
    const { type, title, description, reminderTime, recordDate } = req.body;

    const date = recordDate ? new Date(recordDate) : new Date();
    const startOfDay = moment(date).startOf('day');
    const endOfDay = moment(startOfDay).add(1, 'day');

    let record = await HealthRecord.findOne({
      userId: req.user.id,
      recordDate: {
        $gte: startOfDay.toDate(),
        $lt: endOfDay.toDate()
      }
    });

    if (!record) {
      record = new HealthRecord({
        userId: req.user.id,
        recordDate: startOfDay.toDate(),
        reminders: []
      });
    }

    const reminder = {
      type,
      title,
      description,
      reminderTime: reminderTime || new Date(),
      isCompleted: false
    };

    record.reminders.push(reminder);
    await record.save();

    res.status(201).json({
      success: true,
      message: '提醒创建成功',
      data: reminder
    });
  } catch (error) {
    console.error('创建提醒错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/reminders/:recordId/:reminderId', auth, async (req, res) => {
  try {
    const { isCompleted, title, description, reminderTime } = req.body;

    const record = await HealthRecord.findOne({
      _id: req.params.recordId,
      userId: req.user.id
    });

    if (!record) {
      return res.status(404).json({ 
        success: false, 
        message: '健康记录不存在' 
      });
    }

    const reminder = record.reminders.id(req.params.reminderId);
    if (!reminder) {
      return res.status(404).json({ 
        success: false, 
        message: '提醒不存在' 
      });
    }

    if (isCompleted !== undefined) {
      reminder.isCompleted = isCompleted;
    }
    if (title) {
      reminder.title = title;
    }
    if (description) {
      reminder.description = description;
    }
    if (reminderTime) {
      reminder.reminderTime = reminderTime;
    }

    await record.save();

    res.json({
      success: true,
      message: '提醒更新成功',
      data: reminder
    });
  } catch (error) {
    console.error('更新提醒错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/statistics', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    const startDate = moment().subtract(parseInt(days), 'days').toDate();

    const records = await HealthRecord.find({
      userId: req.user.id,
      recordDate: { $gte: startDate }
    }).sort({ recordDate: 1 });

    const statistics = {
      bloodPressure: {
        avgSystolic: 0,
        avgDiastolic: 0,
        history: []
      },
      bloodSugar: {
        avgFasting: 0,
        avgPostprandial: 0,
        history: []
      },
      weight: {
        avg: 0,
        history: []
      },
      heartRate: {
        avg: 0,
        history: []
      }
    };

    let systolicTotal = 0, diastolicTotal = 0, bpCount = 0;
    let fastingTotal = 0, postprandialTotal = 0, bsCount = 0;
    let weightTotal = 0, weightCount = 0;
    let hrTotal = 0, hrCount = 0;

    records.forEach(record => {
      const dateStr = moment(record.recordDate).format('YYYY-MM-DD');
      
      if (record.bloodPressure) {
        if (record.bloodPressure.systolic) {
          systolicTotal += record.bloodPressure.systolic;
          bpCount++;
          statistics.bloodPressure.history.push({
            date: dateStr,
            systolic: record.bloodPressure.systolic,
            diastolic: record.bloodPressure.diastolic
          });
        }
        if (record.bloodPressure.diastolic) {
          diastolicTotal += record.bloodPressure.diastolic;
        }
      }

      if (record.bloodSugar) {
        if (record.bloodSugar.fasting) {
          fastingTotal += record.bloodSugar.fasting;
          bsCount++;
        }
        if (record.bloodSugar.postprandial) {
          postprandialTotal += record.bloodSugar.postprandial;
        }
        statistics.bloodSugar.history.push({
          date: dateStr,
          fasting: record.bloodSugar.fasting,
          postprandial: record.bloodSugar.postprandial
        });
      }

      if (record.weight) {
        weightTotal += record.weight;
        weightCount++;
        statistics.weight.history.push({
          date: dateStr,
          value: record.weight
        });
      }

      if (record.heartRate) {
        hrTotal += record.heartRate;
        hrCount++;
        statistics.heartRate.history.push({
          date: dateStr,
          value: record.heartRate
        });
      }
    });

    if (bpCount > 0) {
      statistics.bloodPressure.avgSystolic = Math.round(systolicTotal / bpCount);
      statistics.bloodPressure.avgDiastolic = Math.round(diastolicTotal / bpCount);
    }
    if (bsCount > 0) {
      statistics.bloodSugar.avgFasting = Math.round(fastingTotal / bsCount * 10) / 10;
      statistics.bloodSugar.avgPostprandial = Math.round(postprandialTotal / bsCount * 10) / 10;
    }
    if (weightCount > 0) {
      statistics.weight.avg = Math.round(weightTotal / weightCount * 10) / 10;
    }
    if (hrCount > 0) {
      statistics.heartRate.avg = Math.round(hrTotal / hrCount);
    }

    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error('获取健康统计错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

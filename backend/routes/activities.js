const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Activity = require('../models/Activity');
const User = require('../models/User');

const categoryMap = {
  'entertainment': '文娱活动',
  'education': '教育培训',
  'exercise': '健身运动',
  'social': '社交聚会',
  'health': '健康讲座',
  'other': '其他活动'
};

router.get('/', async (req, res) => {
  try {
    const { category, status, keyword, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (category) {
      query.category = category;
    }
    if (status) {
      query.status = status;
    }
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } }
      ];
    }

    const total = await Activity.countDocuments(query);
    const activities = await Activity.find(query)
      .sort({ sortOrder: 1, startDate: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        activities,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        categories: Object.entries(categoryMap).map(([key, label]) => ({ key, label }))
      }
    });
  } catch (error) {
    console.error('获取活动列表错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let matchConditions = { 'participants.userId': req.user.id };
    if (status) {
      matchConditions.status = status;
    }

    const total = await Activity.countDocuments(matchConditions);
    const activities = await Activity.find(matchConditions)
      .sort({ startDate: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const myActivities = activities.map(activity => {
      const myRegistration = activity.participants.find(
        p => p.userId.toString() === req.user.id
      );
      return {
        ...activity.toObject(),
        myRegistration
      };
    });

    res.json({
      success: true,
      data: {
        activities: myActivities,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取我的活动错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    activity.views = (activity.views || 0) + 1;
    await activity.save();

    res.json({
      success: true,
      data: activity
    });
  } catch (error) {
    console.error('获取活动详情错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const { 
      title, 
      description, 
      category, 
      image, 
      startDate, 
      endDate,
      location,
      maxParticipants,
      organizer,
      contactPerson,
      contactPhone,
      requirements,
      status,
      sortOrder
    } = req.body;

    const activity = new Activity({
      title,
      description,
      category: category || 'other',
      image,
      startDate,
      endDate,
      location,
      maxParticipants: maxParticipants || 50,
      organizer,
      contactPerson,
      contactPhone,
      requirements,
      status: status || 'draft',
      sortOrder
    });

    await activity.save();

    res.status(201).json({
      success: true,
      message: '活动创建成功',
      data: activity
    });
  } catch (error) {
    console.error('创建活动错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const { 
      title, 
      description, 
      category, 
      image, 
      startDate, 
      endDate,
      location,
      maxParticipants,
      organizer,
      contactPerson,
      contactPhone,
      requirements,
      status,
      sortOrder
    } = req.body;

    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        category,
        image,
        startDate,
        endDate,
        location,
        maxParticipants,
        organizer,
        contactPerson,
        contactPhone,
        requirements,
        status,
        sortOrder
      },
      { new: true }
    );

    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    res.json({
      success: true,
      message: '活动更新成功',
      data: activity
    });
  } catch (error) {
    console.error('更新活动错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const activity = await Activity.findByIdAndDelete(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    res.json({
      success: true,
      message: '活动删除成功'
    });
  } catch (error) {
    console.error('删除活动错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/:id/register', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    if (activity.status !== 'published') {
      return res.status(400).json({ 
        success: false, 
        message: '该活动暂不接受报名' 
      });
    }

    const now = new Date();
    if (activity.startDate < now) {
      return res.status(400).json({ 
        success: false, 
        message: '活动已开始，无法报名' 
      });
    }

    const alreadyRegistered = activity.participants.some(
      p => p.userId.toString() === req.user.id
    );

    if (alreadyRegistered) {
      return res.status(400).json({ 
        success: false, 
        message: '您已报名该活动' 
      });
    }

    if (activity.currentParticipants >= activity.maxParticipants) {
      return res.status(400).json({ 
        success: false, 
        message: '活动名额已满' 
      });
    }

    const user = await User.findById(req.user.id);
    
    const participant = {
      userId: req.user.id,
      userName: user.realName,
      phone: user.phone,
      status: 'registered'
    };

    activity.participants.push(participant);
    activity.currentParticipants = activity.participants.length;

    await activity.save();

    res.json({
      success: true,
      message: '报名成功',
      data: participant
    });
  } catch (error) {
    console.error('活动报名错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.delete('/:id/register', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    const participantIndex = activity.participants.findIndex(
      p => p.userId.toString() === req.user.id
    );

    if (participantIndex === -1) {
      return res.status(400).json({ 
        success: false, 
        message: '您未报名该活动' 
      });
    }

    activity.participants.splice(participantIndex, 1);
    activity.currentParticipants = activity.participants.length;

    await activity.save();

    res.json({
      success: true,
      message: '已取消报名'
    });
  } catch (error) {
    console.error('取消报名错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id/participants/:participantId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const { status } = req.body;

    const activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ 
        success: false, 
        message: '活动不存在' 
      });
    }

    const participant = activity.participants.id(req.params.participantId);
    if (!participant) {
      return res.status(404).json({ 
        success: false, 
        message: '参与者不存在' 
      });
    }

    participant.status = status;
    await activity.save();

    res.json({
      success: true,
      message: '参与者状态更新成功',
      data: participant
    });
  } catch (error) {
    console.error('更新参与者状态错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const auth = require('../middleware/auth');
const Service = require('../models/Service');

const categoryMap = {
  'cleaning': '保洁服务',
  'care': '陪护服务',
  'medical': '医疗服务',
  'rehabilitation': '康复服务',
  'nutrition': '营养服务',
  'entertainment': '文娱服务'
};

router.get('/', async (req, res) => {
  try {
    const { category, keyword, status, page = 1, limit = 10, sortBy = 'sortOrder', sortOrder = 'asc' } = req.query;

    let query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort
    };

    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .sort(sort)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit);

    res.json({
      success: true,
      data: {
        services,
        pagination: {
          page: options.page,
          limit: options.limit,
          total,
          pages: Math.ceil(total / options.limit)
        },
        categories: Object.entries(categoryMap).map(([key, label]) => ({ key, label }))
      }
    });
  } catch (error) {
    console.error('获取服务列表错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: '服务不存在' 
      });
    }

    res.json({
      success: true,
      data: service
    });
  } catch (error) {
    console.error('获取服务详情错误:', error);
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
      name, 
      category, 
      description, 
      detailedDescription, 
      price, 
      unit, 
      duration,
      image,
      availableTimeSlots,
      requirements,
      status,
      sortOrder
    } = req.body;

    const service = new Service({
      name,
      category,
      description,
      detailedDescription,
      price,
      unit,
      duration,
      image,
      availableTimeSlots,
      requirements,
      status,
      sortOrder
    });

    await service.save();

    res.status(201).json({
      success: true,
      message: '服务创建成功',
      data: service
    });
  } catch (error) {
    console.error('创建服务错误:', error);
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
      name, 
      category, 
      description, 
      detailedDescription, 
      price, 
      unit, 
      duration,
      image,
      availableTimeSlots,
      requirements,
      status,
      sortOrder
    } = req.body;

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        description,
        detailedDescription,
        price,
        unit,
        duration,
        image,
        availableTimeSlots,
        requirements,
        status,
        sortOrder
      },
      { new: true }
    );

    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: '服务不存在' 
      });
    }

    res.json({
      success: true,
      message: '服务更新成功',
      data: service
    });
  } catch (error) {
    console.error('更新服务错误:', error);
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

    const service = await Service.findByIdAndDelete(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: '服务不存在' 
      });
    }

    res.json({
      success: true,
      message: '服务删除成功'
    });
  } catch (error) {
    console.error('删除服务错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Service = require('../models/Service');
const User = require('../models/User');

router.get('/', async (req, res) => {
  try {
    const { serviceId, userId, rating, page = 1, limit = 10 } = req.query;
    
    let query = { status: 'published' };
    
    if (serviceId) {
      query.serviceId = serviceId;
    }
    if (userId) {
      query.userId = userId;
    }
    if (rating) {
      query.rating = parseInt(rating);
    }

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    let statistics = null;
    if (serviceId) {
      const allReviews = await Review.find({ serviceId, status: 'published' });
      const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let totalRating = 0;
      
      allReviews.forEach(review => {
        ratingCounts[review.rating]++;
        totalRating += review.rating;
      });

      statistics = {
        averageRating: allReviews.length > 0 ? (totalRating / allReviews.length).toFixed(1) : 0,
        totalCount: allReviews.length,
        ratingCounts
      };
    }

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        statistics
      }
    });
  } catch (error) {
    console.error('获取评价列表错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const query = { userId: req.user.id };

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取我的评价错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: '评价不存在' 
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error('获取评价详情错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/', auth, [
  body('orderId').notEmpty().withMessage('订单ID不能为空'),
  body('serviceId').notEmpty().withMessage('服务ID不能为空'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('评分必须在1-5之间'),
  body('content').notEmpty().withMessage('评价内容不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        message: '数据验证失败', 
        errors: errors.array() 
      });
    }

    const { orderId, serviceId, rating, content, images, isAnonymous, providerName } = req.body;

    const order = await Order.findOne({ 
      _id: orderId, 
      userId: req.user.id 
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: '订单不存在' 
      });
    }

    if (order.status !== 'completed') {
      return res.status(400).json({ 
        success: false, 
        message: '只能对已完成的订单进行评价' 
      });
    }

    if (order.hasReviewed) {
      return res.status(400).json({ 
        success: false, 
        message: '该订单已评价过了' 
      });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: '服务不存在' 
      });
    }

    const user = await User.findById(req.user.id);

    const review = new Review({
      orderId,
      serviceId,
      userId: req.user.id,
      userName: isAnonymous ? '匿名用户' : user.realName,
      rating,
      content,
      images: images || [],
      providerName: providerName || order.providerName,
      isAnonymous
    });

    await review.save();

    order.hasReviewed = true;
    await order.save();

    const allReviews = await Review.find({ serviceId, status: 'published' });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    service.averageRating = allReviews.length > 0 ? totalRating / allReviews.length : 0;
    service.reviewCount = allReviews.length;
    await service.save();

    res.status(201).json({
      success: true,
      message: '评价发表成功',
      data: review
    });
  } catch (error) {
    console.error('创建评价错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { rating, content, images } = req.body;

    const review = await Review.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: '评价不存在' 
      });
    }

    const hoursDiff = (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60);
    if (hoursDiff > 24) {
      return res.status(400).json({ 
        success: false, 
        message: '评价发表超过24小时无法修改' 
      });
    }

    if (rating !== undefined) {
      review.rating = rating;
    }
    if (content !== undefined) {
      review.content = content;
    }
    if (images !== undefined) {
      review.images = images;
    }

    await review.save();

    const allReviews = await Review.find({ serviceId: review.serviceId, status: 'published' });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const service = await Service.findById(review.serviceId);
    service.averageRating = allReviews.length > 0 ? totalRating / allReviews.length : 0;
    await service.save();

    res.json({
      success: true,
      message: '评价更新成功',
      data: review
    });
  } catch (error) {
    console.error('更新评价错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id/reply', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const { content } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: '评价不存在' 
      });
    }

    review.reply = {
      content,
      createdAt: new Date(),
      replier: req.user.username
    };

    await review.save();

    res.json({
      success: true,
      message: '回复成功',
      data: review
    });
  } catch (error) {
    console.error('回复评价错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: '评价不存在' 
      });
    }

    const serviceId = review.serviceId;

    await Review.findByIdAndDelete(req.params.id);

    const order = await Order.findById(review.orderId);
    if (order) {
      order.hasReviewed = false;
      await order.save();
    }

    const allReviews = await Review.find({ serviceId, status: 'published' });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const service = await Service.findById(serviceId);
    service.averageRating = allReviews.length > 0 ? totalRating / allReviews.length : 0;
    service.reviewCount = allReviews.length;
    await service.save();

    res.json({
      success: true,
      message: '评价已删除'
    });
  } catch (error) {
    console.error('删除评价错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

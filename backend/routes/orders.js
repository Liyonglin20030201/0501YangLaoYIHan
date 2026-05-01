const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const Service = require('../models/Service');
const User = require('../models/User');

const generateOrderNo = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(100000 + Math.random() * 900000);
  return `EC${year}${month}${day}${random}`;
};

router.get('/', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = { userId: req.user.id };
    
    if (status) {
      query.status = status;
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: '订单不存在' 
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/', auth, [
  body('serviceId').notEmpty().withMessage('服务ID不能为空'),
  body('serviceDate').notEmpty().withMessage('服务日期不能为空'),
  body('timeSlot').notEmpty().withMessage('服务时段不能为空'),
  body('contactPerson').notEmpty().withMessage('联系人不能为空'),
  body('contactPhone').notEmpty().withMessage('联系电话不能为空'),
  body('address').notEmpty().withMessage('服务地址不能为空')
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

    const { 
      serviceId, 
      serviceDate, 
      timeSlot, 
      contactPerson, 
      contactPhone, 
      address, 
      notes,
      quantity = 1
    } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: '服务不存在' 
      });
    }

    if (service.status !== 'available') {
      return res.status(400).json({ 
        success: false, 
        message: '该服务暂不可用' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: '用户不存在' 
      });
    }

    const serviceDateTime = new Date(serviceDate);
    const existingOrder = await Order.findOne({
      serviceId,
      serviceDate: {
        $gte: new Date(serviceDateTime.setHours(0, 0, 0, 0)),
        $lt: new Date(serviceDateTime.setHours(23, 59, 59, 999))
      },
      timeSlot,
      status: { $nin: ['cancelled', 'refunded'] }
    });

    if (existingOrder) {
      return res.status(400).json({ 
        success: false, 
        message: '该时段已被预约，请选择其他时段' 
      });
    }

    const totalAmount = service.price * quantity;

    const order = new Order({
      orderNo: generateOrderNo(),
      userId: req.user.id,
      serviceId,
      serviceName: service.name,
      serviceCategory: service.category,
      serviceDate,
      timeSlot,
      contactPerson,
      contactPhone,
      address,
      price: service.price,
      quantity,
      totalAmount,
      notes
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: order
    });
  } catch (error) {
    console.error('创建订单错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: '订单不存在' 
      });
    }

    if (order.status !== 'pending' && order.status !== 'confirmed') {
      return res.status(400).json({ 
        success: false, 
        message: '当前订单状态无法取消' 
      });
    }

    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      remark: reason || '用户取消订单'
    });

    await order.save();

    res.json({
      success: true,
      message: '订单已取消',
      data: order
    });
  } catch (error) {
    console.error('取消订单错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: '权限不足' 
      });
    }

    const { status, remark, providerName, providerPhone } = req.body;

    const validStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: '无效的订单状态' 
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: '订单不存在' 
      });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      remark: remark || '状态更新'
    });

    if (providerName) {
      order.providerName = providerName;
    }
    if (providerPhone) {
      order.providerPhone = providerPhone;
    }

    await order.save();

    res.json({
      success: true,
      message: '订单状态更新成功',
      data: order
    });
  } catch (error) {
    console.error('更新订单状态错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/:id/pay', auth, async (req, res) => {
  try {
    const { simulateFailure = false } = req.body;
    
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: '订单不存在' 
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        message: '只有待支付的订单可以进行支付' 
      });
    }

    console.log(`\n========================================`);
    console.log(`[模拟支付处理] 订单号: ${order.orderNo}`);
    console.log(`订单金额: ¥${order.totalAmount}`);
    console.log(`模拟失败: ${simulateFailure}`);
    
    if (simulateFailure) {
      console.log(`支付结果: 失败`);
      console.log(`========================================\n`);
      
      order.status = 'cancelled';
      order.statusHistory.push({
        status: 'cancelled',
        remark: '支付失败，订单已取消'
      });
      
      await order.save();
      
      return res.status(400).json({
        success: false,
        message: '支付失败，订单已取消'
      });
    }
    
    console.log(`支付结果: 成功`);
    console.log(`========================================\n`);

    order.status = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      remark: '支付成功，订单已确认'
    });

    await order.save();

    res.json({
      success: true,
      message: '支付成功，订单已确认',
      data: order
    });
  } catch (error) {
    console.error('支付错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

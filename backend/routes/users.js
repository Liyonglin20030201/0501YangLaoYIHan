const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      username: user.username, 
      role: user.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

router.post('/register', [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').isLength({ min: 6 }).withMessage('密码长度至少6位'),
  body('realName').notEmpty().withMessage('真实姓名不能为空'),
  body('phone').notEmpty().withMessage('手机号不能为空'),
  body('role').optional().isIn(['elder', 'family']).withMessage('角色无效')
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

    const { username, password, realName, phone, role, gender, birthday, address } = req.body;

    const existingUser = await User.findOne({ 
      $or: [{ username }, { phone }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: '用户名或手机号已存在' 
      });
    }

    const user = new User({
      username,
      password,
      realName,
      phone,
      role: role || 'elder',
      gender,
      birthday,
      address
    });

    await user.save();

    const token = generateToken(user);

    const userResponse = {
      id: user._id,
      username: user.username,
      realName: user.realName,
      phone: user.phone,
      role: user.role,
      gender: user.gender,
      birthday: user.birthday,
      address: user.address
    };

    res.status(201).json({
      success: true,
      message: '注册成功',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.post('/login', [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空')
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

    const { username, password } = req.body;

    const user = await User.findOne({ 
      $or: [{ username }, { phone: username }] 
    });

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: '用户名或密码错误' 
      });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ 
        success: false, 
        message: '账号已被禁用，请联系管理员' 
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: '用户名或密码错误' 
      });
    }

    const token = generateToken(user);

    const userResponse = {
      id: user._id,
      username: user.username,
      realName: user.realName,
      phone: user.phone,
      role: user.role,
      gender: user.gender,
      birthday: user.birthday,
      address: user.address,
      emergencyContact: user.emergencyContact
    };

    res.json({
      success: true,
      message: '登录成功',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: '用户不存在' 
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { realName, phone, gender, birthday, address, emergencyContact, avatar } = req.body;

    if (phone) {
      const existingUser = await User.findOne({ 
        phone, 
        _id: { $ne: req.user.id } 
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: '手机号已被其他用户使用' 
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        realName,
        phone,
        gender,
        birthday,
        address,
        emergencyContact,
        avatar
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: '用户不存在' 
      });
    }

    res.json({
      success: true,
      message: '信息更新成功',
      user
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

router.put('/password', auth, [
  body('oldPassword').notEmpty().withMessage('原密码不能为空'),
  body('newPassword').isLength({ min: 6 }).withMessage('新密码长度至少6位')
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

    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: '用户不存在' 
      });
    }

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: '原密码错误' 
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

module.exports = router;

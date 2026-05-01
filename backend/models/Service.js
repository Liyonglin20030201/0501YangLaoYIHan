const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['cleaning', 'care', 'medical', 'rehabilitation', 'nutrition', 'entertainment'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  detailedDescription: {
    type: String
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    default: '次'
  },
  duration: {
    type: Number,
    default: 60
  },
  image: {
    type: String,
    default: ''
  },
  availableTimeSlots: [{
    day: { 
      type: String, 
      enum: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] 
    },
    times: [String]
  }],
  requirements: [String],
  status: {
    type: String,
    enum: ['available', 'unavailable'],
    default: 'available'
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);

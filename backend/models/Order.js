const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNo: {
    type: String,
    unique: true,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  serviceName: {
    type: String,
    required: true
  },
  serviceCategory: {
    type: String,
    required: true
  },
  serviceDate: {
    type: Date,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  contactPerson: {
    type: String,
    required: true
  },
  contactPhone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  statusHistory: [{
    status: String,
    updatedAt: { type: Date, default: Date.now },
    remark: String
  }],
  notes: {
    type: String
  },
  providerName: {
    type: String
  },
  providerPhone: {
    type: String
  },
  hasReviewed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

orderSchema.pre('save', function(next) {
  if (this.isNew) {
    this.statusHistory = [{
      status: 'pending',
      remark: '订单已创建'
    }];
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);

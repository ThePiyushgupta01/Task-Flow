const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  action: { 
    type: String, 
    required: true 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  board: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Board', 
    required: true 
  },
  task: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Task' 
  },
  metadata: { 
    type: mongoose.Schema.Types.Mixed 
  }
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);

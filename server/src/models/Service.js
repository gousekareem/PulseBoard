const mongoose = require('mongoose');

const SERVICE_STATUSES = ['operational', 'degraded', 'outage', 'maintenance'];
const ENVIRONMENTS = ['production', 'staging', 'development'];

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    environment: { type: String, enum: ENVIRONMENTS, default: 'production' },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: SERVICE_STATUSES, default: 'operational' },
  },
  { timestamps: true }
);

serviceSchema.index({ name: 1, environment: 1 }, { unique: true });

module.exports = mongoose.model('Service', serviceSchema);
module.exports.SERVICE_STATUSES = SERVICE_STATUSES;
module.exports.ENVIRONMENTS = ENVIRONMENTS;

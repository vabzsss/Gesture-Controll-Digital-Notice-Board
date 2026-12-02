const mongoose = require('mongoose');


const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'Administrator'
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String
    },
    passwordHash: {
      type: String
    },
    role: {
      type: String,
      default: 'admin'
    }
  },
  {
    timestamps: true,
    strict: false
  }
);

adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Admin', adminSchema);

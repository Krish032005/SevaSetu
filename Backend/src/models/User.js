const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String, // String, so a leading 0 or + is not lost
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // hidden in normal queries; use .select("+password") at login
    },

    role: {
      type: String,
      enum: ["superadmin", "admin", "volunteer"],
      default: "volunteer",
    },

    // accounts are created by someone with authority, so they start approved.
    // use "suspended" later to block a user without deleting them.
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "approved",
    },

    // who created this account (superadmin -> admin, admin -> volunteer)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },

    // the help center this admin / volunteer belongs to
    // (add the HelpCenter model later; the field can stay empty until then)
    helpCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HelpCenter",
    },
  },
  { timestamps: true }
);

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
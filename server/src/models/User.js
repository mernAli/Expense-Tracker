import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function () {
  return { id: this._id, name: this.name, email: this.email, isVerified: this.isVerified };
};

export default mongoose.model("User", userSchema);

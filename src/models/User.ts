import mongoose, { Schema, type Document, type Model } from "mongoose";

export type AddressLabel = "Home" | "Work" | "Other";
export type UserStatus = "active" | "suspended";

export interface IAddress {
  _id?: mongoose.Types.ObjectId;
  label: AddressLabel;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  profilePhotoUrl: string;
  status: UserStatus;
  emailVerified: boolean;
  addresses: IAddress[];
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    label: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home",
    },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true, default: "" },
    landmark: { type: String, trim: true, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true, default: "India" },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true, default: "" },
    profilePhotoUrl: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["active", "suspended", "pending_verification"],
      default: "active",
      index: true,
    },
    emailVerified: { type: Boolean, default: false },
    addresses: { type: [AddressSchema], default: [] },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

// Ensure at most one default address when saving/updating via document middleware
UserSchema.pre("save", function () {
  if (!this.addresses?.length) return;
  const defaultIndices = this.addresses
    .map((addr, idx) => (addr.isDefault ? idx : -1))
    .filter((idx) => idx !== -1);

  if (defaultIndices.length === 0) {
    this.addresses[0].isDefault = true;
  } else if (defaultIndices.length > 1) {
    const keepIdx = defaultIndices[defaultIndices.length - 1];
    this.addresses.forEach((addr, idx) => {
      addr.isDefault = idx === keepIdx;
    });
  }
});

const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>("User", UserSchema);

export default User;
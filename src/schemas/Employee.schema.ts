import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type EmployeeDocument = Employee & Document & {
  _id: Types.ObjectId;
};

@Schema({ timestamps: true })
export class Employee {
  // 🔹 Identity / Account
  @Prop({ required: true })
  firstName!: string;

  @Prop({ required: true })
  lastName!: string;

  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true, minlength: 8, select: false })
  password!: string;

  @Prop()
  phoneNumber?: string;

  @Prop()
  profileImage?: string;

  @Prop()
  bio?: string;

  @Prop({ default: true })
  isFirstLogin!: boolean;

  @Prop({ default: false })
  mustChangePassword?: boolean;

  @Prop()
  temporaryPassword?: string;

  // 🔹 Role & Permissions
  @Prop({ required: true, enum: ["ADMIN", "EMPLOYEE"] })
  role!: "ADMIN" | "EMPLOYEE";

  @Prop({ type: [String], default: [] })
  permissions?: string[];

  // 🔹 Salon Association
  @Prop({ type: Types.ObjectId, ref: "Salon", required: true })
  salon!: Types.ObjectId;

  // 🔹 Services & Bookings
  @Prop({ type: [Types.ObjectId], ref: "Theservice", default: [] })
  assignedServices?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: "Booking", default: [] })
  bookings?: Types.ObjectId[];

  // 🔹 Availability
  @Prop({
    default: "Available",
    enum: ["Available", "Busy", "Off"],
  })
  availabilityStatus?: "Available" | "Busy" | "Off";

  @Prop({
    type: [
      {
        day: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
      },
    ],
    default: [],
    _id: false,
  })
  workingHours?: { day: string; startTime: string; endTime: string }[];

  @Prop({ type: [String], default: [] })
  daysOff?: string[];

  // 🔹 Reviews & Ratings
  @Prop({ type: [Types.ObjectId], ref: "Review", default: [] })
  reviews?: Types.ObjectId[];

  @Prop({ default: 0 })
  rating?: number;

  @Prop({ default: 0 })
  reviewCount?: number;

  // 🔹 Financial (optional for now)
  @Prop({ default: 0 })
  salary?: number;

  @Prop({ default: 0 })
  commissionRate?: number;

  @Prop({ default: 0 })
  totalEarnings?: number;

  // 🔹 Account Status
  @Prop({ default: "PENDING", enum: ["PENDING", "ACTIVE", "SUSPENDED", "RESIGNED"] })
status?: "PENDING" | "ACTIVE" | "SUSPENDED" | "RESIGNED";

  @Prop({ default: true })
  isActive?: boolean;

  @Prop({ type: Date, default: Date.now })
  joinDate?: Date;

  @Prop()
  lastLogin?: Date;
    // store hashed refresh tokens (could be array for multi-device)
    @Prop({ type: String, default: null })
    currentHashedRefreshToken?: string | null
  // 🔹 Communication / Notifications
  @Prop({ type: [String], default: [] })
  notifications?: string[];
    @Prop({type:Boolean , default:false})
    isVerified!:Boolean;
    /// My last updated of somthings help in the booking
    @Prop({ type: Number, default: 10 })
  bufferTime!: number;  // it the time that Employee take between bookings Okay 

  @Prop({ type: Number, default: 30 })
  maxAdvanceBooking!: number;        // Prevent client  form booking TOO far in the future

  @Prop({ type: Number, default: 480 })
  maxBookingDuration!: number;    // Prevent Client bookin a long time of a booking long periode of time yaamel booking ikoun of 4 hours  ..

  @Prop({ type: Number, default: 1 })
  capacity!: number;           // capacity hoia 9adech El employee
  //Some employees CAN handle multiple clients simultaneously
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);

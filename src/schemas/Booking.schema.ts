import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Field, ObjectType, ID } from '@nestjs/graphql';
import { Document, Model, Types } from "mongoose";

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
  RESCHEDULED = 'rescheduled'
}

export enum CashPaymentStatus {
  PENDING = 'pending',
  PAID = 'paid'
}

@Schema({ timestamps: true })
@ObjectType()
export class Booking {
  @Field(() => ID)
  _id!: string;

  // Core relationships
  @Prop({ type: Types.ObjectId, ref: 'Client', required: true, index: true })
  @Field(() => ID)
  client!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true, index: true })
  @Field(() => ID)
  employee!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Salon', required: true, index: true })
  @Field(() => ID)
  salon!: Types.ObjectId;

  // Services - just array of ObjectIds (clean and simple)
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Theservice' }], required: true })
  @Field(() => [ID])
  services!: Types.ObjectId[];

  // Booking details
  @Prop({ required: true })
  @Field()
  startTime!: Date;

  @Prop({ required: true })
  @Field()
  endTime!: Date;

  @Prop({ required: true })
  @Field()
  duration!: number; // in minutes

  // Pricing - store the total at time of booking
  @Prop({ required: true, min: 0 })
  @Field()
  totalAmount!: number;

  // Simple cash payment status
  @Prop({ 
    type: String, 
    enum: CashPaymentStatus, 
    default: CashPaymentStatus.PENDING,
    index: true 
  })
  @Field(() => String)
  cashPaymentStatus!: CashPaymentStatus;

  // Status
  @Prop({ 
    type: String, 
    enum: BookingStatus, 
    default: BookingStatus.PENDING,
    index: true 
  })
  @Field(() => String)
  status!: BookingStatus;

  // Timestamps from client
  @Prop({ required: true })
  @Field()
  clientBookedAt!: Date;

  // Additional info
  @Prop()
  @Field({ nullable: true })
  clientNotes?: string;

  @Prop()
  @Field({ nullable: true })
  employeeNotes?: string;

  @Prop()
  @Field({ nullable: true })
  cancellationReason?: string;



  @Prop({ type: Types.ObjectId, ref: 'Booking' })
  rescheduledFrom?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Booking' })
  rescheduledTo?: Types.ObjectId;

  // Simple check-in
  @Prop()
  @Field({ nullable: true })
  checkedInAt?: Date;

  // Auto timestamps
  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

export type BookingDocument = Booking & Document;
export const BookingSchema = SchemaFactory.createForClass(Booking);

// Indexes
BookingSchema.index({ client: 1, startTime: -1 });
BookingSchema.index({ employee: 1, startTime: -1 });
BookingSchema.index({ salon: 1, startTime: -1 });
BookingSchema.index({ status: 1, startTime: 1 });
BookingSchema.index({ services: 1 }); // Index for searching by service

// Prevent double-booking
BookingSchema.index(
  { employee: 1, startTime: 1, status: 1 }, 
  { 
    unique: true,
    partialFilterExpression: { 
      status: { $in: ['pending', 'confirmed'] } 
    }
  }
);

// Pre-save middleware to calculate endTime
BookingSchema.pre('save', function(this: BookingDocument, next) {
  if (this.isNew && !this.endTime && this.startTime && this.duration) {
    this.endTime = new Date(this.startTime.getTime() + this.duration * 60000);
  }
  next();
});

// Helper methods
BookingSchema.methods.canBeCancelled = function(this: BookingDocument) {
  const now = new Date();
  const hoursUntilBooking = (this.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  return ['pending', 'confirmed'].includes(this.status) && hoursUntilBooking > 2;
};

BookingSchema.statics.findConflictingBookings = async function(
  employeeId: string,
  startTime: Date,
  endTime: Date,
  excludeBookingId?: string
) {
  const query: any = {
    employee: employeeId,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } }
    ]
  };
  
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  
  return this.find(query);
};

export interface BookingModel extends Model<BookingDocument> {
  findConflictingBookings(
    employeeId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
  ): Promise<BookingDocument[]>;
}
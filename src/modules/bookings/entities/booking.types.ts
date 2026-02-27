// entities/booking.entity.ts
import { Field, ObjectType, ID, Float, registerEnumType } from '@nestjs/graphql';
import { BookingStatus, CashPaymentStatus } from '../../../schemas/Booking.schema';
import { ClientEntity } from 'src/modules/clients/entities/Client.model';
import { Employee } from 'src/modules/employees/entities/employee.types';
import { Salon } from 'src/modules/salons/entites/Salon.model';
import { ServiceType } from 'src/modules/services/entities/services.types';


// Register enums with GraphQL
registerEnumType(BookingStatus, {
  name: 'BookingStatus',
  description: 'Current status of the booking',
});

registerEnumType(CashPaymentStatus, {
  name: 'CashPaymentStatus',
  description: 'Payment status for cash bookings',
});

// Main Booking Type
@ObjectType()
export class BookingType {
  @Field(() => ID)
  id!: string;

  // Core relationships - using your existing types
  @Field(() => ClientEntity)
  client!: ClientEntity;

  @Field(() => Employee )
  employee!: Employee;

  @Field(() => Salon)
  salon!: Salon;

  @Field(() => [ServiceType])
  services!: ServiceType[];

  // Booking details
  @Field()
  startTime!: Date;

  @Field()
  endTime!: Date;

  @Field()
  duration!: number;

  // Pricing
  @Field(() => Float)
  totalAmount!: number;

  // Status
  @Field(() => CashPaymentStatus)
  cashPaymentStatus!: CashPaymentStatus;

  @Field(() => BookingStatus)
  status!: BookingStatus;

  // Timestamps
  @Field()
  clientBookedAt!: Date;

  // Additional info
  @Field({ nullable: true })
  clientNotes?: string;

  @Field({ nullable: true })
  employeeNotes?: string;

  @Field({ nullable: true })
  cancellationReason?: string;

  @Field(() => ID, { nullable: true })
  rescheduledFrom?: string;

  @Field(() => ID, { nullable: true })
  rescheduledTo?: string;

  // Check-in
  @Field({ nullable: true })
  checkedInAt?: Date;

  // Auto timestamps
  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

// Walk-in specific booking type (extends base)
@ObjectType()
export class WalkInBookingType extends BookingType {
  @Field({ nullable: true })
  walkInClientName?: string;

  @Field({ nullable: true })
  walkInClientPhone?: string;

  @Field({ nullable: true })
  walkInClientEmail?: string;

  @Field()
  createdBy!: string;

  @Field(() => ID, { nullable: true })
  createdByUser?: string;

  @Field()
  isWalkIn!: boolean;
}

// Pagination response
@ObjectType()
export class BookingListResponse {
  @Field(() => [BookingType])
  items!: BookingType[];

  @Field()
  totalCount!: number;

  @Field()
  hasMore!: boolean;

  @Field({ nullable: true })
  cursor?: string;
}

// Calendar event type
@ObjectType()
export class CalendarEvent {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  start!: Date;

  @Field()
  end!: Date;

  @Field({ nullable: true })
  color?: string;

  @Field(() => BookingType, { nullable: true })
  booking?: BookingType;
}

// Stats response
@ObjectType()
export class BookingStats {
  @Field()
  totalBookings!: number;

  @Field()
  completedBookings!: number;

  @Field()
  cancelledBookings!: number;

  @Field(() => Float)
  totalRevenue!: number;

  @Field(() => Float)
  averageBookingValue!: number;

  @Field()
  upcomingBookings!: number;

  @Field()
  pendingBookings!: number;

  @Field()
  noShowBookings!: number;

  @Field(() => Float)
  completionRate!: number;
}

// Time slot availability
@ObjectType()
export class TimeSlot {
  @Field()
  startTime!: Date;

  @Field()
  endTime!: Date;

  @Field()
  available!: boolean;

  @Field({ nullable: true })
  reason?: string;
}
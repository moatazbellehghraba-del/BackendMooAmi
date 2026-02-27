import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';
import { Review } from 'src/modules/clients/entities/Client.model';
import { ServiceType } from 'src/modules/services/entities/services.types';

@ObjectType()
export class WorkingHour {
  @Field()
  day!: string;

  @Field()
  startTime!: string;

  @Field()
  endTime!: string;
}

@ObjectType()
export class Employee {
  // 🔹 Basic Info
  @Field(() => ID)
  _id!: string;

  @Field()
  firstName!: string;

  @Field()
  lastName!: string;

  @Field()
  email!: string;

  @Field({ nullable: true })
  phoneNumber?: string;

  @Field({ nullable: true })
  profileImage?: string;

  @Field({ nullable: true })
  bio?: string;

  @Field()
  mustChangePassword!: boolean;

  @Field({ nullable: true })
  temporaryPassword?: string;

  @Field(() => Boolean)
  isFirstLogin!: boolean;

  // 🔹 Role & Permissions
  @Field()
  role!: 'ADMIN' | 'EMPLOYEE';

  @Field(() => [String], { nullable: true })
  permissions?: string[];

  // 🔹 Salon Relation
  @Field(() => ID)
  salon!: string;

  // 🔹 Services & Bookings
  @Field(() => [ID], { nullable: true })
  assignedServices?: string[];

  @Field(() => [ServiceType], { nullable: true })
  assignedServicesDetails?: ServiceType[];

  @Field(() => [ID], { nullable: true })
  bookings?: string[];

  // 🔹 Availability
  @Field({ nullable: true })
  availabilityStatus?: 'Available' | 'Busy' | 'Off';

  @Field(() => [WorkingHour], { nullable: true })
  workingHours?: WorkingHour[];

  @Field(() => [String], { nullable: true })
  daysOff?: string[];

  // 🔹 Reviews & Ratings
  @Field(() => [ID], { nullable: true })
  reviews?: string[];

  @Field(() => [Review], { nullable: true })
  reviewDetails?: Review[];

  @Field(() => Float, { nullable: true })
  rating?: number;

  @Field(() => Float, { nullable: true })
  reviewCount?: number;

  // 🔹 Financial
  @Field(() => Float, { nullable: true })
  salary?: number;

  @Field(() => Float, { nullable: true })
  commissionRate?: number;

  @Field(() => Float, { nullable: true })
  totalEarnings?: number;

  // 🔹 Account Info
  @Field({ nullable: true })
  verified?: boolean;

  @Field({ nullable: true })
  status?: 'ACTIVE' | 'SUSPENDED' | 'RESIGNED';

  @Field({ nullable: true })
  isActive?: boolean;

  @Field({ nullable: true })
  joinDate?: Date;

  @Field({ nullable: true })
  lastLogin?: Date;

  // 🔹 Communication
  @Field(() => [String], { nullable: true })
  notifications?: string[];
  // Hethou detals teb3in el booking 
  @Field(() => Int, { defaultValue: 15 })
  bufferTime?: number;

  @Field(() => Int, { defaultValue: 30 })
  maxAdvanceBooking?: number;

  @Field(() => Int, { defaultValue: 480 })
  maxBookingDuration?: number;

  @Field(() => Int, { defaultValue: 1 })
  capacity?: number;
}

// dto/update-booking.dto.ts
import { Field, InputType, ID, PartialType } from '@nestjs/graphql';
import { 
  IsMongoId, IsNotEmpty, IsOptional, IsString, 
  IsDate, IsEnum, IsNumber, Min, IsArray, 
  IsBoolean
} from 'class-validator';
import { Type } from 'class-transformer';
import { BookingStatus, CashPaymentStatus } from '../../../schemas/Booking.schema';
import { CreateBookingInput } from './create-booking.dto';

@InputType()
export class UpdateBookingInput extends PartialType(CreateBookingInput) {
  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  id!: string;

  @Field(() => BookingStatus, { nullable: true })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @Field(() => CashPaymentStatus, { nullable: true })
  @IsOptional()
  @IsEnum(CashPaymentStatus)
  cashPaymentStatus?: CashPaymentStatus;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  cancellationReason?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  checkedInAt?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  employeeNotes?: string;
}

// Specific input for status updates
@InputType()
export class UpdateBookingStatusInput {
  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  id!: string;

  @Field(() => BookingStatus)
  @IsNotEmpty()
  @IsEnum(BookingStatus)
  status!: BookingStatus;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  reason?: string; // for cancellation/no-show
}

// Specific input for rescheduling
@InputType()
export class RescheduleBookingInput {
  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  id!: string;

  @Field()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  newStartTime!: Date;

  @Field()
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  newDuration!: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  reason?: string;
}

// Specific input for check-in
@InputType()
export class CheckInBookingInput {
  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  id!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  checkedInAt?: Date; // If not provided, use current time
}

// Input for adding employee notes
@InputType()
export class AddEmployeeNotesInput {
  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  id!: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  employeeNotes!: string;
}

// Input for filtering bookings
@InputType()
export class BookingFilterInput {
  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsMongoId()
  clientId?: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsMongoId()
  employeeId?: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsMongoId()
  salonId?: string;

  @Field(() => BookingStatus, { nullable: true })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @Field(() => CashPaymentStatus, { nullable: true })
  @IsOptional()
  @IsEnum(CashPaymentStatus)
  cashPaymentStatus?: CashPaymentStatus;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isWalkIn?: boolean;
}
import { InputType, Field, PartialType } from '@nestjs/graphql';
import { CreateEmployeeDto, WorkingHourInput } from './create-employee.dto';
import { IsOptional, IsEnum, IsArray } from 'class-validator';

@InputType()
export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @Field({ nullable: true })
  @IsOptional()
  status?: "ACTIVE" | "SUSPENDED" | "RESIGNED";

  @Field({ nullable: true })
  @IsOptional()
  isActive?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  lastLogin?: Date;

  @Field(() => [WorkingHourInput], { nullable: true })
  @IsOptional()
  workingHours?: WorkingHourInput[];
  // Hethoum ya bro teb33in el bookingssssssssss 
  @Field({ nullable: true })
  @IsOptional()
  bufferTime?: number;

  @Field({ nullable: true })
  @IsOptional()
  maxAdvanceBooking?: number;

  @Field({ nullable: true })
  @IsOptional()
  maxBookingDuration?: number;

  @Field({ nullable: true })
  @IsOptional()
  capacity?: number;
}

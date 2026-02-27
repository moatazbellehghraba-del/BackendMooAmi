import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty, MinLength, IsOptional, IsArray, ValidateNested, IsPhoneNumber } from 'class-validator';
import { Type } from 'class-transformer';


@InputType()
export class WorkingHoursInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  day!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  startTime!: string; // Matches your schema

  @Field()
  @IsString()
  @IsNotEmpty()
  endTime!: string; // Matches your schema
}

@InputType()
export class CompleteOnboardingInput {
  @Field()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  profileImage?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @IsPhoneNumber() // Optional but validates format if provided
  phoneNumber?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  bio?: string;

  @Field(() => [WorkingHoursInput], { nullable: true })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkingHoursInput)
  workingHours?: WorkingHoursInput[];

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  daysOff?: string[];
}
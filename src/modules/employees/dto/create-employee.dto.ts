import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsOptional, IsEnum, MinLength, IsMongoId, IsArray } from 'class-validator';

@InputType()
export class CreateEmployeeDto {
  // 🔹 Identity
  @Field()
  @IsNotEmpty()
  firstName!: string;

  @Field()
  @IsNotEmpty()
  lastName!: string;

  @Field()
  @IsEmail()
  email!: string;

  @Field()
  @IsNotEmpty()
  @MinLength(8)
  password!: string;

  @Field({ nullable: true })
  @IsOptional()
  phoneNumber?: string;

  @Field({ nullable: true })
  @IsOptional()
  profileImage?: string;

  @Field({ nullable: true })
  @IsOptional()
  bio?: string;

  // 🔹 Role
  @Field()
  @IsEnum(["ADMIN", "EMPLOYEE"])
  role!: "ADMIN" | "EMPLOYEE";

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  permissions?: string[];

  // 🔹 Salon association
  @Field()
  @IsMongoId()
  salon!: string;

  // 🔹 Optional schedule
  @Field(() => [WorkingHourInput], { nullable: true })
  @IsOptional()
  workingHours?: WorkingHourInput[];

  @Field(() => [String], { nullable: true })
  @IsOptional()
  daysOff?: string[];
}

// Nested Input for working hours
@InputType()
export class WorkingHourInput {
  @Field()
  day!: string;

  @Field()
  startTime!: string;

  @Field()
  endTime!: string;
}

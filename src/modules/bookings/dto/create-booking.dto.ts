// dto/create-booking.dto.ts
import { Field, InputType, ID } from '@nestjs/graphql';
import { 
  IsDate, IsNotEmpty, IsArray, IsNumber, Min, 
  IsOptional, IsString, IsMongoId, ValidateIf, IsEnum
} from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class CreateBookingInput {
  // Client can be either:
  // 1. Existing client ID (app user)
  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsMongoId()
  clientId?: string;

  // 2. Walk-in client info (no account)
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  walkInClientName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  walkInClientPhone?: string;

  // You need at least one of these
  @ValidateIf(o => !o.clientId && !o.walkInClientName)
  @IsNotEmpty({ message: 'Either clientId or walkInClientName is required' })
  dummyField?: string;

  @Field(() => ID)
  @IsNotEmpty()
  @IsMongoId()
  employee!: string;

  @Field(() => [ID])
  @IsArray()
  @IsMongoId({ each: true })
  @IsNotEmpty()
  services!: string[];

  @Field()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  startTime!: Date;

  @Field()
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  duration!: number; // in minutes

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  clientNotes?: string;

  // Who is creating this booking?
  @Field(() => String)
  @IsNotEmpty()
  @IsEnum(['client', 'employee', 'admin'])
  createdBy!: 'client' | 'employee' | 'admin';
}
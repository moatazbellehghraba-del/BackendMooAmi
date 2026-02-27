import { InputType, Field, Float, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min, IsEnum, IsBoolean, IsArray, IsMongoId } from 'class-validator';
import { ServiceCategory } from './ServiceCategory';

@InputType()
export class CreateServiceInput {

  

  @Field()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => Int)
  @IsNumber()
  @Min(1)
  duration!: number; // minutes

  @Field(() => Float)
  @IsNumber()
  @Min(0)
  price!: number;

  @Field(() => ServiceCategory)
  @IsEnum(ServiceCategory)
  category!: ServiceCategory;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  employees?: string[];

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  homeService?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  image?: string;
}

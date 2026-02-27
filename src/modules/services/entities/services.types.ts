import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';
import { ServiceCategory } from '../dto/ServiceCategory';

import { Employee } from 'src/modules/employees/entities/employee.types';

@ObjectType()
export class ServiceType {

  @Field(() => ID)
  _id!: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int)
  duration!: number; // minutes

  @Field(() => Float)
  price!: number;

  @Field(() => ServiceCategory)
  category!: ServiceCategory;

  @Field(() => [Employee], { nullable: true })
  employees?: Employee[];

  @Field()
  homeService!: boolean;

  @Field()
  isActive!: boolean;

  @Field({ nullable: true })
  image?: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
  // 🔴 ADD THIS LINE BELOW 🔴
  @Field(() => ID) 
  salon_id!: string;
}

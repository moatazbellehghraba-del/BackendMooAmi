// src/graphql-types/review.type.ts
import { Field, ObjectType, ID, Float } from '@nestjs/graphql';
import { ClientEntity } from 'src/modules/clients/entities/Client.model';
import { Employee } from 'src/modules/employees/entities/employee.types';
import { Salon } from 'src/modules/salons/entites/Salon.model';


@ObjectType()
export class ReviewType {
  @Field(() => ID)
  id!: string;

    // We want client info here
  @Field(() => ClientEntity) // A new type with only firstName & lastName
  client!: ClientEntity;

  @Field(() => Salon , {nullable:true})
  salon!: Salon;
  @Field(() => Employee, { nullable: true })
  employee?: Employee;
  @Field(() => Float)
  rating!: number;

  @Field({ nullable: true })
  comment?: string;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;
}
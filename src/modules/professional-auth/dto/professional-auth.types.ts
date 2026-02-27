import { ObjectType, Field } from '@nestjs/graphql';
import { Employee } from '../../employees/entities/employee.types';

@ObjectType()
export class ProfessionalAuthResponse {
  @Field()
  accessToken!: string;

  @Field(() => Employee)
  employee!: Employee;
}

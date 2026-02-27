import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
class EmployeeInfo {
  @Field()
  _id!: string;

  @Field()
  firstName!: string;

  @Field()
  lastName!: string;

  @Field()
  email!: string;

  @Field()
  role!: string;

  @Field()
  salon!: string;
}

@ObjectType()
class Tokens {
  @Field()
  accessToken!: string;

  @Field()
  refreshToken!: string;
}

@ObjectType()
export class ProLoginResponse {
  @Field(() => EmployeeInfo)
  employee!: EmployeeInfo;

  @Field(() => Tokens)
  tokens!: Tokens;
}

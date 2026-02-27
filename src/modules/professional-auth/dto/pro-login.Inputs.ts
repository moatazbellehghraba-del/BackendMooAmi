import { Field, InputType, registerEnumType } from '@nestjs/graphql';
import { RoleType } from './role.enum';
// 1. Import class-validator decorators
import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';

registerEnumType(RoleType, {
  name: 'RoleType',
});

@InputType()
export class ProLoginInput {
  @Field()
  @IsEmail()      // 2. Add these!
  @IsNotEmpty()
  email!: string;

  @Field()
  @IsString()     // 2. Add these!
  @IsNotEmpty()
  password!: string;

  @Field(() => RoleType)
  @IsEnum(RoleType) // 2. Add these!
  roleType!: RoleType;
}
import { Field, InputType } from "@nestjs/graphql";
import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator";
import { RoleType } from "src/modules/professional-auth/dto/role.enum";

// create-employee.input.ts (or dto)
@InputType()
export class AddAnEmployeeInput {
  @Field()
  @IsEmail()
  email!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  firstName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  lastName?: string;

 
}
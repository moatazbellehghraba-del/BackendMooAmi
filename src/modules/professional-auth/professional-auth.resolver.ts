import { Resolver, Mutation, Args, ObjectType, Field , Query} from '@nestjs/graphql';
import { ProfessionalAuthService } from './professional-auth.service';
import { ProfessionalAuthResponse } from './dto/professional-auth.types';
import { Salon } from '../salons/entites/Salon.model';
import { CreateSalonDto } from '../salons/dto/create-salon.dto';
import { ProLoginResponse } from './dto/pro-login.response';
import { ProLoginInput } from './dto/pro-login.Inputs';
import { TokenResponse } from '../auth/dto/token-response.model';
import { VerifyAdminInput } from './dto/Verify-adminInput';

import { Employee } from '../employees/entities/employee.types';
import { CurrentPro} from './decorators/current-employee.decorator';
import { UseGuards } from '@nestjs/common';
import { GqlProfessionalAuthGuard } from './gql-auth.guard';
import { AddAnEmployeeInput } from '../employees/dto/AddEmployeeDto';
import { RoleType } from './dto/role.enum';
import { Roles } from './decorators/roles.decorator';
import { RolesGuard } from './gurds/roles.guard';
@ObjectType()
export class RegisterResponsee {
  @Field()
  message!: string;
}
@ObjectType()
export class LogoutResponse {
  @Field()
  message!: string;
}
@ObjectType()
export class ProfessionalRegisterResponse {
  @Field()
  message!: string;
}
@Resolver()
export class ProfessionalAuthResolver {
  constructor(
    private readonly professionalAuthService: ProfessionalAuthService,
  ) {}
  // ******************************Create new SAllon **********************************************************
  @Mutation(()=>ProfessionalRegisterResponse)
  NewCreateSalon(@Args('createSalonInput') createSalonInput: CreateSalonDto){
    return this.professionalAuthService.registerSalon(createSalonInput)
  }
  //*********************************VerifyEmail of the Adminnnnnnnnn */
  @Mutation(() => TokenResponse) 
async verifyAdminEmail(
  @Args('verifyAdminInput') verifyAdminInput: VerifyAdminInput,
) {
  return this.professionalAuthService.verifyProEmailofTheAdmin(
    verifyAdminInput.email,
    verifyAdminInput.code,
  );
}
//*************************************Resend the Verify Eamil .************************** */
    @Mutation(()=>RegisterResponsee)
    async resendVerifyEmail(@Args('email') email:string) {
              return this.professionalAuthService.ResendCode(email)
    }
  /************************Login Screnn ************************ */
  @Mutation(() => ProLoginResponse)
  ProLogin(
    @Args('proLoginInput') proLoginInput: ProLoginInput,
  ) {
    return this.professionalAuthService.proLogin(
      proLoginInput.email,
      proLoginInput.password,
      proLoginInput.roleType,
    );
  }
  //****************************************Refresh Tokensssssss */
  @Mutation(() => TokenResponse)
refreshTokens(
  @Args('userId') userId: string,
  @Args('refreshToken') refreshToken: string,
) {
  return this.professionalAuthService.refreshProTokens(
    userId,
    refreshToken,
  );
}
//****************************************Logout ************ */
@Mutation(() => LogoutResponse)
logout(
  @Args('userId') userId: string,
) {
  return this.professionalAuthService.LogoutPro(userId);
}
//****************************************Get the Current Client */
@UseGuards(GqlProfessionalAuthGuard)
@Query(()=>Employee)
async curPro(@CurrentPro() user:any) {
  const id = user._id.toString(); 
  
  return this.professionalAuthService.getCurrentProfessional(id);
}
//*****************************************Working in part of adding a new employee by the owner  */
@UseGuards(GqlProfessionalAuthGuard,RolesGuard)
@Roles(RoleType.ADMIN)
@Mutation(() => Employee)
async inviteEmployee(
  @CurrentPro() admin: any, // This is the Owner/Admin from the JWT
  @Args('input') input: AddAnEmployeeInput,
) {
  const id = admin._id.toString();
  // We pass the requester's ID and the new employee's data
  return this.professionalAuthService.inviteNewEmployee(id, input);
}

  // @Mutation(() => ProfessionalAuthResponse)
  // async loginProfessional(
  //   @Args('email') email: string,
  //   @Args('password') password: string,
  //   @Args('roleType', { type: () => String })
  //   roleType: 'EMPLOYEE' | 'ADMIN',
  // ): Promise<ProfessionalAuthResponse> {
  //   return this.professionalAuthService.login(
  //     email,
  //     password,
  //     roleType,
  //   );
  // }
}

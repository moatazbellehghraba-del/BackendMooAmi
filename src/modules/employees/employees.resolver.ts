import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { EmployeesService } from './employees.service';
import { UseGuards } from '@nestjs/common';
import { GqlProfessionalAuthGuard } from '../professional-auth/gql-auth.guard';
import { RolesGuard } from '../professional-auth/gurds/roles.guard';
import { Roles } from '../professional-auth/decorators/roles.decorator';
import { RoleType } from '../professional-auth/dto/role.enum';
import { Employee } from './entities/employee.types';
import { CurrentPro } from '../professional-auth/decorators/current-employee.decorator';
import { CompleteOnboardingInput } from './dto/CompleteOnboardingInput';

@Resolver()
export class EmployeesResolver {
    constructor(private readonly employeeService:EmployeesService){}
    // ********************** Resend the Email invitation to an Employeee *********

    @UseGuards(GqlProfessionalAuthGuard, RolesGuard)
    @Roles(RoleType.ADMIN)
    @Mutation(() => Boolean)
async resendEmployeeInvitation(
  @Args('email') email: string,
) {
  // We keep the resolver lean and delegate logic to the service
  return this.employeeService.resendEmployeeInvitation(email);
}
//**************************** Complete the Onboarding Ingput of the Employee with his data  */
@UseGuards(GqlProfessionalAuthGuard , RolesGuard)
 @Roles(RoleType.EMPLOYEE)
@Mutation(() => Employee)
async completeOnboarding(
  @CurrentPro() employee: any, 
  @Args('input') input: CompleteOnboardingInput,
) {
  return this.employeeService.completeEmployeeOnboarding(employee._id.toString(), input);
}
}

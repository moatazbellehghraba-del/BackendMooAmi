import { forwardRef, Module } from '@nestjs/common';
import { EmployeesResolver } from './employees.resolver';
import { EmployeesService } from './employees.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Employee, EmployeeSchema } from 'src/schemas/Employee.schema';
import { SalonsModule } from '../salons/salons.module';
import { VerificationCodeModule } from '../verification-code/verification-code.module';
import { EmailModule } from '../email/email.module';
import { CloudinaryModule } from '../shared/cloudinary/cloudinary.module';


@Module({
  imports:[MongooseModule.forFeature([{name:Employee.name, schema:EmployeeSchema}]),VerificationCodeModule, CloudinaryModule,EmailModule,forwardRef(()=>SalonsModule)] ,
  providers: [EmployeesResolver, EmployeesService], 
  exports: [EmployeesService,EmployeesModule]
})
export class EmployeesModule {}

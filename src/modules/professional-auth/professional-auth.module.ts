import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { Employee, EmployeeSchema } from '../../schemas/Employee.schema';
import { ProfessionalAuthService } from './professional-auth.service';
import { ProfessionalAuthResolver } from './professional-auth.resolver';
import { ProfessionalJwtStrategy } from './jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailModule } from '../email/email.module';
import { VerificationCodeModule } from '../verification-code/verification-code.module';

import { EmployeesModule } from '../employees/employees.module';
import { SalonsModule } from '../salons/salons.module';
@Module({
  imports: [
    VerificationCodeModule ,
    EmailModule,
    ConfigModule,
    SalonsModule ,
   EmployeesModule ,
    MongooseModule.forFeature([
      { name: Employee.name, schema: EmployeeSchema },
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('PROFESSIONAL_JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  providers: [
    ProfessionalAuthService,
    ProfessionalAuthResolver,
    ProfessionalJwtStrategy,
  ],
  exports: [ProfessionalAuthService],
})
export class ProfessionalAuthModule {}

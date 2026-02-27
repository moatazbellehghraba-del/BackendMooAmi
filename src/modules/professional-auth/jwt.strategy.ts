import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from '../../schemas/Employee.schema';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProfessionalJwtStrategy extends PassportStrategy(
  Strategy,
  'professional-jwt',
) {
  constructor(
    @InjectModel(Employee.name)
    private employeeModel: Model<EmployeeDocument>,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: any): Promise<Employee> {
    const employee = await this.employeeModel.findById(payload.sub);

    if (!employee) {
      throw new UnauthorizedException('Employee not found');
    }

   

    return employee;
  }
}

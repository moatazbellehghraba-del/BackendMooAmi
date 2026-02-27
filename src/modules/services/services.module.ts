import { forwardRef, Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesResolver } from './services.resolver';
import { MongooseModule } from '@nestjs/mongoose';
import { Theservice, TheserviceSchema } from 'src/schemas/Theservice.schema';
import { SalonsModule } from '../salons/salons.module';
import { Employee, EmployeeSchema } from 'src/schemas/Employee.schema';
import { Salon, SalonSchema } from 'src/schemas/Salon.schema'; // Add this import

@Module({
    imports: [
    MongooseModule.forFeature([
      { name: Theservice.name, schema: TheserviceSchema },
      { name: Employee.name, schema: EmployeeSchema },
      { name: Salon.name, schema: SalonSchema },
    ]),
    forwardRef(() => SalonsModule),
  ],
  providers: [ServicesService, ServicesResolver] ,
  exports:[ServicesService]
})
export class ServicesModule {}

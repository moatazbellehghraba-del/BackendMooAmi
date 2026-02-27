import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from 'src/schemas/Employee.schema';

import * as crypto from 'crypto';
import * as bcrypt  from 'bcryptjs'
import { VerficationCodeService } from '../verification-code/verfication-code.service';
import { EmailService } from '../email/email.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { RoleType } from '../professional-auth/dto/role.enum';

@Injectable()
export class EmployeesService {
   
    constructor(@InjectModel(Employee.name) private employeeModel : Model<EmployeeDocument> , private readonly verficationCodeService: VerficationCodeService , private readonly emailService:EmailService ){}
     private generateTemporaryPassword(): string {
  return crypto.randomBytes(6).toString('hex'); // 12 characters
}
  // Find employee using his email //////////
  async findOneByEmail(email:string):Promise<EmployeeDocument | null> {
    return this.employeeModel.findOne({ email }).select('+password').exec();
  }
  async findEmpById(userId: string) : Promise<EmployeeDocument|null> {
    return this.employeeModel.findById(userId).exec()
  }
 
  //🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹 Create automatic Admin for a Salon  it's work correct 🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹
  async createAdminForSalon(
    salonId: string,
    email: string,
    password: string,
    firstName = 'Admin',
    lastName = 'Owner',
  ): Promise<Employee> {
    // 1️⃣ Check if an ADMIN already exists for this salon
    const existingAdmin = await this.employeeModel.findOne({
      salon: salonId,
      role: 'ADMIN',
    });

    if (existingAdmin) {
      throw new BadRequestException('Admin already exists for this salon');
    }

    // 2️⃣ Hash the password (used temporarily)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️⃣ Create Employee document in PENDING state
    const adminEmployee = new this.employeeModel({
      firstName,
      lastName,
      email,
      password: hashedPassword, // store hashed temporary password
      
      role: 'ADMIN',
      salon: salonId,
      status: 'PENDING',       // pending until first login
      isActive: true,         // admin not active yet
      isFirstLogin: true,      // forces first login flow
      mustChangePassword: false,
      verified: false,
    });

    // 4️⃣ Save to DB
    const savedAdmin = await adminEmployee.save();

    // 5️⃣ Generate verification code and send email
    const code = await this.verficationCodeService.generateCode(savedAdmin.email);
    await this.emailService.sendVerificationCode(savedAdmin.email, code);

    return savedAdmin;
  }

   //🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹 Create Employee With Invitation  it's work correct 🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹
  async createEmployeeWithInvitation(
  salonId: string,
  input: {
    email: string;
    firstName?: string;
    lastName?: string;
   
  }
) {
  const existingEmployee = await this.employeeModel.findOne({
    email: input.email,
    salon: salonId,
  });

  if (existingEmployee) {
    throw new BadRequestException('Employee already exists in this salon');
  }

  // 1️⃣ Generate temporary password
  const tempPassword = this.generateTemporaryPassword();

  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(tempPassword, saltRounds);

  // 2️⃣ Create employee
  const employee = await this.employeeModel.create({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    role: "EMPLOYEE",
    salon: salonId,
    password: hashedPassword,
     mustChangePassword: false,
    status: 'PENDING',
    isActive: true,
    isFirstLogin: true,
  
  });

  // 3️⃣ Send email with temp password
  await this.emailService.sendEmployeeInvitation(
    employee.email,
    tempPassword,
  );

  return employee;
}
 //🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹 ResendEmployee Inivitaion okay it's work correct🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹
async resendEmployeeInvitation(email: string) {
  const employee = await this.employeeModel.findOne({email})

  if (!employee) {
    throw new Error('Employee not found');
  }

  if (employee.status !== 'PENDING') {
    throw new Error('Employee already activated');
  }

    // 1️⃣ Generate temporary password
  const tempPassword = this.generateTemporaryPassword();

  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(tempPassword, saltRounds);
  // 2 Save to database the new paaswrod that i generate
 employee.password=hashedPassword ;
 await employee.save()
  await this.emailService.sendEmployeeInvitation(
    email,
    tempPassword,
  );

  return true;
}
 //🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹 Activate Employee Accoutn🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹
async activateEmployeeAccount(email: string, code: string) {
  const isValid = await this.verficationCodeService.verifyCode(email, code);

  if (!isValid) {
    throw new Error('Invalid or expired code');
  }

  const employee = await this.employeeModel.findOne({ email });

  if (!employee) {
    throw new Error('Employee not found');
  }

  employee.status = 'ACTIVE';
  employee.isActive = true;

  await employee.save();

  return employee;
} //🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹 Complete Employee Onboarding  it's wrok correct🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹🔹
async completeEmployeeOnboarding(
  employeeId: string,
  input: {
    password: string;
    profileImage?: string;
    bio?: string;
    workingHours?: any[];
    daysOff?: string[];
    phoneNumber?: string;

  }
) {
  const employee = await this.employeeModel.findById(employeeId);

  if (!employee) {
    throw new Error('Employee not found');
  }

  if (!employee.isFirstLogin) {
    throw new Error('Onboarding already completed.Use profile update instead.');
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  employee.password = hashedPassword;
  employee.profileImage = input.profileImage;
  employee.phoneNumber = input.phoneNumber; 
  employee.bio = input.bio;
  employee.workingHours = input.workingHours;
  employee.daysOff = input.daysOff;
  employee.isFirstLogin = false;
  employee.isVerified= true
  employee.status = 'ACTIVE'; // 👈 Important: They are no longer PENDING

  await employee.save();

  return employee;
}

  // 🔹🔹🔹🔹🔹 Validate Invitation Code 🔹🔹🔹🔹🔹
  async validateEmployeeInvitationCode(email: string, code: string): Promise<boolean> {
    const employee = await this.employeeModel.findOne({ email });

    if (!employee) throw new NotFoundException('Employee not found');
    if (employee.status !== 'PENDING') throw new ForbiddenException('Employee already activated');

    const isValid = await this.verficationCodeService.verifyCode(email, code);
    if (!isValid) throw new BadRequestException('Invalid or expired invitation code');

    return true;
  }

  // 🔹🔹🔹🔹🔹 Set Initial Employee Password (First Login) 🔹🔹🔹🔹🔹
  async setInitialEmployeePassword(email: string, code: string, newPassword: string): Promise<Employee> {
    const employee = await this.employeeModel.findOne({ email });
    if (!employee) throw new NotFoundException('Employee not found');
    if (employee.status !== 'PENDING') throw new ForbiddenException('Employee already activated');

    const isValid = await this.verficationCodeService.verifyCode(email, code);
    if (!isValid) throw new BadRequestException('Invalid or expired code');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    employee.password = hashedPassword;
    employee.isFirstLogin = false;
    employee.mustChangePassword = false;
    employee.status = 'ACTIVE';
    employee.isActive = true;

    await employee.save();
    return employee;
  }

  // 🔹🔹🔹🔹🔹 Change Employee Password (After Login) 🔹🔹🔹🔹🔹
  async changeEmployeePassword(employeeId: string, oldPassword: string, newPassword: string): Promise<Employee> {
    const employee = await this.employeeModel.findById(employeeId).select('+password');
    if (!employee) throw new NotFoundException('Employee not found');
    if (employee.status !== 'ACTIVE') throw new ForbiddenException('Employee not active');

    const isMatch = await bcrypt.compare(oldPassword, employee.password);
    if (!isMatch) throw new BadRequestException('Old password is incorrect');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    employee.password = hashedPassword;
    employee.mustChangePassword = false;

    await employee.save();
    return employee;
  }

  // 🔹🔹🔹🔹🔹 Reset Employee Password (Admin Trigger / Forgot Password) 🔹🔹🔹🔹🔹
  async resetEmployeePassword(employeeId: string): Promise<void> {
    const employee = await this.employeeModel.findById(employeeId);
    if (!employee) throw new NotFoundException('Employee not found');

    const tempCode = await this.verficationCodeService.generateCode(employee.email);
    const hashedPassword = await bcrypt.hash(tempCode, 10);

    employee.password = hashedPassword;
    employee.mustChangePassword = true;
    employee.isFirstLogin = true;

    await employee.save();

    // Send email with temporary password/code
    await this.emailService.sendVerificationCode(employee.email, tempCode);
  }
  // 🔹🔹🔹🔹🔹 Find the admin of a given salon 🔹🔹🔹🔹🔹
  async findAdminBySalon(salonId: string): Promise<Employee | null> {
    return this.employeeModel.findOne({ salon: salonId, role: 'ADMIN' });
  }
  
   // Find Admin the Employee and make it verified ... 
   async findAdminandVerifieeAccount(email:string):Promise<EmployeeDocument | null> {
return await this.employeeModel.findOneAndUpdate(
    { email: email, role: 'ADMIN' }, 
    { 
isVerified: true ,status: 'ACTIVE' }, // Make sure this matches your schema (verified or isVerified?)
    { new: true }
  ).exec();
   }
   // 

    async setCurrentRefreshToken(hashed:string , userId:string) {
    await this.employeeModel.findByIdAndUpdate(userId,{currentHashedRefreshToken:hashed})
  }
  async  removeRefreshTokenofthePro(userId:string){
     await this.employeeModel.findByIdAndUpdate(userId,{currentHashedRefreshToken:null})
  }
}
  
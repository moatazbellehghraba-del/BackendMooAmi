import { Injectable, UnauthorizedException, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { EmployeesService } from '../employees/employees.service';
import { Employee } from '../employees/entities/employee.types';
import { CreateSalonDto } from '../salons/dto/create-salon.dto';
import { SalonsService } from '../salons/salons.service';
import { VerficationCodeService } from '../verification-code/verfication-code.service';
import { EmailService } from '../email/email.service';
import { ConfigService } from '@nestjs/config';
import { RoleType } from './dto/role.enum';
import { AddAnEmployeeInput } from '../employees/dto/AddEmployeeDto';

@Injectable()
export class ProfessionalAuthService {
  constructor(
    private readonly employeeService: EmployeesService,
    private readonly salonService : SalonsService ,
    private readonly jwtService: JwtService,
    private readonly verificationCodeService:VerficationCodeService , 
    private readonly emailService : EmailService ,
     private config: ConfigService
  ) {}

  /**
   * Login method for employees/admins
   * @param email - Employee email
   * @param password - Employee password
   * @param roleType - 'EMPLOYEE' | 'ADMIN'
   * @returns { employee, accessToken }
   * 
   */
  //************************CREATE THE SALON AND THE OWNER BY DEFAULT ;;;; Ok it's work  */
  async registerSalon(createSalonInput:CreateSalonDto ) {
  const { email, phoneNumber, password, ownerName, businessName } = createSalonInput;

  // 1️⃣ Check if email or phone already exists
  const existing = await this.salonService.findByEmailOrPhone(email, phoneNumber);
  if (existing) {
    throw new BadRequestException('Email or phone number already exists');
  }

  // 2️⃣ Hash salon password
  

  // 3️⃣ Create the salon
  const salon = await this.salonService.create(
    createSalonInput);


  // 5️⃣ Generate verification code for admin email
  const code = await this.verificationCodeService.generateCode(email);

  // 6️⃣ Send verification email
  await this.emailService.sendVerificationCode(email, code);

  // 7️⃣ Return created salon info (without password)
  return {
  
    message: 'Salon registered successfully. Please verify your email to activate your account.'
  };
}
// 🔹 **********************Professional login                           ok it's work 
  async proLogin(email: string, password: string, roleType: RoleType) {
    // 1️⃣ Find employee by email
    const employee = await this.employeeService.findOneByEmail(email);
    if (!employee) throw new UnauthorizedException('Invalid credentials');

    // 2️⃣ Role check
    if (employee.role !== roleType) {
      throw new UnauthorizedException(`This account is not a ${roleType}`);
    }

 
if (!password || !employee.password) {
  throw new UnauthorizedException('Invalid credentials or password missing in DB');
}
    // 3️⃣ Validate password
    const isPasswordValid = await bcrypt.compare(password, employee.password);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');
    //  validate if the account is verified or NOT 
if (roleType!="EMPLOYEE") {
     if (!employee.isVerified) {
    const code=await this.verificationCodeService.generateCode(email)
    await this.emailService.sendVerificationCode(email,code)
    throw new UnauthorizedException(
      'Account not verified. Please verify your email first.',
    );
  }
}
    // 4️⃣ Generate JWT tokens
    const tokens = await this.getTokens(employee._id.toString(), employee.email, employee.role, employee.salon.toString());
    // If user is STAFF/Employee, we check if they are active

    // 5️⃣ Hash & store refresh token
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, +this.config.get('BCRYPT_SALT_ROUNDS') || 12);
    await this.employeeService.setCurrentRefreshToken(hashedRefresh, employee._id.toString());

    // 6️⃣ Return employee info + tokens
    return {
      employee: {
        _id: employee._id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        role: employee.role,
        salon: employee.salon,
      },
      tokens,
    };
  }

  // 🔹***************** Generate access + refresh tokens
  async getTokens(userId: string, email: string, role: string, salonId: string) {
    const payload = { sub: userId, email, role, salonId };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get('JWT_ACCESS_EXPIRATION') || '15m',
    });

    const refreshToken = await this.jwtService.signAsync({ sub: userId }, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRATION') || '7d',
    });

    return { accessToken, refreshToken };
  }
  async refreshProTokens(userId:string , refreshToken:string) {
    const prof= await this.employeeService.findEmpById(userId)
      if (!prof || !prof.currentHashedRefreshToken) throw new UnauthorizedException();
      const refreshMatches = await bcrypt.compare(refreshToken, prof.currentHashedRefreshToken);
      if (!refreshMatches) throw new UnauthorizedException();
      const tokens = await this.getTokens(prof._id.toString(), prof.email, prof.role, prof.salon.toString());
      const newHashed = await bcrypt.hash(tokens.refreshToken, +this.config.get('BCRYPT_SALT_ROUNDS') || 12);
      await this.employeeService.setCurrentRefreshToken(newHashed, userId)
      return tokens
  }
  //******************************Verify Email account ************************************** */
  async verifyProEmailofTheAdmin(email:string , code :string) {
    const valid = await this.verificationCodeService.verifyCode(email,code)
    if(!valid) throw new BadRequestException("Invalid or expired code")
    const employee = await this.employeeService.findAdminandVerifieeAccount(email);

  // ✅ THIS FIXES THE 'POSSIBLY NULL' ERROR
  if (!employee) {
    throw new NotFoundException("Admin account not found");
  }
     const tokens = await this.getTokens(employee._id.toString(), employee.email, employee.role, employee.salon.toString());

    // 5️⃣ Hash & store refresh token
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, +this.config.get('BCRYPT_SALT_ROUNDS') || 12);
    await this.employeeService.setCurrentRefreshToken(hashedRefresh, employee._id.toString());
    return tokens
  }
  //**********************************Logout ...................; */
  async LogoutPro(userId:string) {
    await this.employeeService.removeRefreshTokenofthePro(userId)
    return {message: 'Logged out successfully'}
  }
  //*******************************Resend verify code resend code **************************** */
  async ResendCode(email:string){
      const  exists= await this.employeeService.findOneByEmail(email) 
      if (!exists) throw new BadRequestException("User not found")
      const code = await this.verificationCodeService.generateCode(email)
      // send new verfication email code ..... 
      await this.emailService.sendVerificationCode(email,code)
      return {message:'Verfication email sent'}

    }
  //********************************GET CUURENT Client ********************************** */
  async getCurrentProfessional(userId: string){
    console.log('Service received ID:', userId); // Should be a plain string
    return this.employeeService.findEmpById(userId)
  }

  //**********************************************Working in Parts of coding the Employeeeeeeeeeeee  */
  //**************************************************Add an Employee by an admin it's work correct   */


async inviteNewEmployee(requesterId: string, input:AddAnEmployeeInput) {
  // 1️⃣ Fetch requester with a lean query
  const owner = await this.employeeService.findEmpById(requesterId);
  
  // 2️⃣ Strict Role Authorization
  if (!owner || owner.role !== RoleType.ADMIN) {
    throw new ForbiddenException('Access Denied: Only salon owners can invite staff.');
  }

  // 3️⃣ Delegation to EmployeeService
  return this.employeeService.createEmployeeWithInvitation(
    owner.salon.toString(), 
    input
  );
}
}

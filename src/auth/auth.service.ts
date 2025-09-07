import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { 
      email: user.email, 
      sub: user._id, 
      role: user.role 
    };

    return {
      token: this.jwtService.sign(payload),
      user,
      expiresIn: 86400, // 24 hours
    };
  }

  async refreshToken(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.userId, 
      role: user.role 
    };

    return {
      token: this.jwtService.sign(payload),
      expiresIn: 86400,
    };
  }
}

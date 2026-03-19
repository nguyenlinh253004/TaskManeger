import { BadRequestException, Injectable, UnauthorizedException,ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
@Injectable()
export class AuthService {
constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

async register(dto: RegisterDto) {
  const { email, password, name } = dto;
  try {
    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (existing) {
      throw new BadRequestException('Email đã tồn tại');
    }

    const hashed = await bcrypt.hash(password, 10);
    console.log('Hashed password OK');

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        name,
        role: 'USER',
      },
    });

    console.log('User created:', user.id);

    return { message: 'Đăng ký thành công', userId: user.id };
  } catch (error) {
    console.error('Register error:', error); // In lỗi chi tiết
    throw error; // Ném lại để Nest trả 500 với message
  }
}

async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) {  // Thêm check !user.password để tránh null
      return null;
    }

    const isValid = await bcrypt.compare(pass, user.password);
    if (isValid) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

async login(user: any) {
  console.log('JWT_SECRET from env:', process.env.JWT_SECRET);
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload, { secret: process.env.JWT_SECRET,expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, {secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' });
    // Lưu refresh token vào DB (hoặc hash rồi lưu để an toàn hơn)
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      message: 'Đăng nhập thành công',
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  // Hàm refresh token (sẽ dùng sau)
async refreshToken(refreshToken: string) {
  try {
    const payload = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET,
    });

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
       console.log(user)
    if (!user || user.refreshToken !== refreshToken) {
      throw new ForbiddenException('Refresh token không hợp lệ');
    }

    const newAccessToken = this.jwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
      { secret: process.env.JWT_SECRET, expiresIn: '15m' },
    );

    return { accessToken: newAccessToken };
  } catch (err) {
    throw new ForbiddenException('Refresh token không hợp lệ');
  }
}

async logout(userId: string) {
  await this.prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });

  return { message: 'Đăng xuất thành công' };
}
}
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/jwt/jwt.guard';
import { RolesGuard } from 'src/auth/role/role.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('test')
export class TestController {
  constructor(private prisma: PrismaService) {}

  @Get('db')
  async checkDb() {
    const users = await this.prisma.user.findMany();
    return { message: 'Kết nối DB thành công', totalUsers: users.length };
  }

  @Get('protected')
@UseGuards(JwtAuthGuard)
async protectedRoute(@Req() req) {
  return { message: 'Đây là route bảo vệ', user: req.user };
}

@Get('admin-only')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
async adminOnly() {
  return { message: 'Chỉ ADMIN mới thấy' };
}
}
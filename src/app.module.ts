import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { TestController } from '../test/test.controller';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { WorkspaceModule } from './workspace/workspace.module';
import { BoardModule } from './board/board.module';
import { TaskModule } from './task/task.module';
@Module({
  imports: [
    ThrottlerModule.forRoot({
       throttlers: [
    {
      ttl: 60000, // milliseconds (v5+)
      limit: 10,
    },
  ],
    }),
    ConfigModule.forRoot({ isGlobal: true ,
      envFilePath: '.env',}), // Để dùng env toàn app
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key-very-long', // Thay bằng key mạnh
      signOptions: { expiresIn: '15m' }, // Access token hết hạn sau 15 phút
    }),
    AuthModule,
    WorkspaceModule,
    BoardModule,
    TaskModule,
  ],
  controllers: [TestController],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBoardDto } from './dto/create-board.dto';

@Injectable()
export class BoardService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBoardDto) {
    // Kiểm tra user có quyền trong workspace không
    const isMember = await this.prisma.workspaceMember.findFirst({
      where: {
        workspaceId: dto.workspaceId,
        userId,
      },
    });

    if (!isMember) {
      throw new ForbiddenException('Bạn không có quyền tạo board trong workspace này');
    }

    // Tạo board và các column mặc định
    const board = await this.prisma.board.create({
      data: {
        name: dto.name,
        description: dto.description,
        workspaceId: dto.workspaceId,
        columns: {
          create: [
            { name: 'To Do', order: 1 },
            { name: 'In Progress', order: 2 },
            { name: 'Done', order: 3 },
          ],
        },
      },
      include: { columns: true },
    });

    return board;
  }

  async findAllInWorkspace(userId: string, workspaceId: string) {
    const isMember = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId, userId },
    });

    if (!isMember) {
      throw new ForbiddenException('Bạn không có quyền xem board trong workspace này');
    }

    return this.prisma.board.findMany({
      where: { workspaceId },
      include: { columns: true },
    });
  }

  async findOne(userId: string, boardId: string) {
    const board = await this.prisma.board.findUnique({
      where: { id: boardId },
      include: { columns: { include: { tasks: true } } },
    });

    if (!board) throw new NotFoundException('Không tìm thấy board');

    const isMember = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId: board.workspaceId, userId },
    });

    if (!isMember) throw new ForbiddenException('Bạn không có quyền xem board này');

    return board;
  }
}
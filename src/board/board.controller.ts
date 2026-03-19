import { Body, Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { BoardService } from './board.service';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { CreateBoardDto } from './dto/create-board.dto';

@Controller('boards')
@UseGuards(JwtAuthGuard)
export class BoardController {
  constructor(private boardService: BoardService) {}

  @Post()
  async create(@Request() req, @Body() dto: CreateBoardDto) {
    return this.boardService.create(req.user.userId, dto);
  }

  @Get('workspace/:workspaceId')
  async findAllInWorkspace(@Request() req, @Param('workspaceId') workspaceId: string) {
    return this.boardService.findAllInWorkspace(req.user.userId, workspaceId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.boardService.findOne(req.user.userId, id);
  }
}
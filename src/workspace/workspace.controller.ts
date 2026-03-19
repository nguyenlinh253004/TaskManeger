import { Body, Controller, Get, Post, UseGuards, Request,Param } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  @Post()
  async create(@Request() req, @Body() dto: CreateWorkspaceDto) {
    return this.workspaceService.create(req.user.userId, dto);
  }

  @Get()
  async findAll(@Request() req) {
    return this.workspaceService.findAll(req.user.userId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.workspaceService.findOne(req.user.userId, id);
  }
}
import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { PiecesService } from './pieces.service';
import {
  CreatePieceDto,
  UpdatePieceDto,
  UpdatePieceProgressDto,
  UpdatePieceStatusDto,
} from './dto/piece.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, PieceStatus } from '../common/enums';

@ApiTags('Pieces')
@Controller('pieces')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class PiecesController {
  constructor(private readonly piecesService: PiecesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create new piece' })
  @ApiResponse({ status: 201, description: 'Piece created successfully' })
  @ApiResponse({ status: 409, description: 'Piece reference already exists' })
  create(@Body() createPieceDto: CreatePieceDto) {
    return this.piecesService.create(createPieceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all pieces with filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'projectId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: PieceStatus })
  @ApiResponse({ status: 200, description: 'Pieces retrieved successfully' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('projectId') projectId?: string,
    @Query('status') status?: PieceStatus,
  ) {
    return this.piecesService.findAll(page, limit, search, projectId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get piece by ID with related data' })
  @ApiResponse({ status: 200, description: 'Piece retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Piece not found' })
  findOne(@Param('id') id: string) {
    return this.piecesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update piece' })
  @ApiResponse({ status: 200, description: 'Piece updated successfully' })
  @ApiResponse({ status: 404, description: 'Piece not found' })
  @ApiResponse({ status: 409, description: 'Piece reference already exists' })
  update(@Param('id') id: string, @Body() updatePieceDto: UpdatePieceDto) {
    return this.piecesService.update(id, updatePieceDto);
  }

  @Put(':id/progress')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update piece progress' })
  @ApiResponse({ status: 200, description: 'Piece progress updated successfully' })
  @ApiResponse({ status: 404, description: 'Piece not found' })
  updateProgress(@Param('id') id: string, @Body() updateProgressDto: UpdatePieceProgressDto) {
    return this.piecesService.updateProgress(id, updateProgressDto);
  }

  @Put(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update piece status' })
  @ApiResponse({ status: 200, description: 'Piece status updated successfully' })
  @ApiResponse({ status: 404, description: 'Piece not found' })
  updateStatus(@Param('id') id: string, @Body() updateStatusDto: UpdatePieceStatusDto) {
    return this.piecesService.updateStatus(id, updateStatusDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Delete piece' })
  @ApiResponse({ status: 200, description: 'Piece deleted successfully' })
  @ApiResponse({ status: 404, description: 'Piece not found' })
  async remove(@Param('id') id: string) {
    await this.piecesService.remove(id);
    return { message: 'Piece deleted successfully' };
  }
}

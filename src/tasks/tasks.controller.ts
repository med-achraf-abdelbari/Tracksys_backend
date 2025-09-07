import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Put,
  Param, 
  Delete, 
  UseGuards, 
  Query,
  Request
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { 
  ApiTags, 
  ApiBearerAuth, 
  ApiOperation, 
  ApiResponse,
  ApiQuery 
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { 
  CreateTaskDto, 
  UpdateTaskDto, 
  UpdateTaskStatusDto, 
  UpdateTaskProgressDto,
  AssignResourcesDto 
} from './dto/task.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, TaskStatus } from '../common/enums';

@ApiTags('Tasks')
@Controller('tasks')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Create new task' })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
    return this.tasksService.create(createTaskDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks with filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  @ApiQuery({ name: 'resourceId', required: false, type: String })
  @ApiQuery({ name: 'pieceId', required: false, type: String })
  @ApiQuery({ name: 'assignedToMe', required: false, type: Boolean })
  @ApiQuery({ name: 'dueDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Tasks retrieved successfully' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: TaskStatus,
    @Query('resourceId') resourceId?: string,
    @Query('pieceId') pieceId?: string,
    @Query('assignedToMe') assignedToMe?: boolean,
    @Query('dueDate') dueDate?: string,
    @Request() req?
  ) {
    return this.tasksService.findAll(
      page, 
      limit, 
      search, 
      status, 
      resourceId, 
      pieceId, 
      assignedToMe, 
      dueDate,
      req.user.userId
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID with related data' })
  @ApiResponse({ status: 200, description: 'Task retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update task' })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Put(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update task status' })
  @ApiResponse({ status: 200, description: 'Task status updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  updateStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateTaskStatusDto) {
    return this.tasksService.updateStatus(id, updateStatusDto);
  }

  @Put(':id/progress')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update task progress' })
  @ApiResponse({ status: 200, description: 'Task progress updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  updateProgress(@Param('id') id: string, @Body() updateProgressDto: UpdateTaskProgressDto) {
    return this.tasksService.updateProgress(id, updateProgressDto);
  }

  @Post(':id/assign')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Assign resources to task' })
  @ApiResponse({ status: 200, description: 'Resources assigned successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  assignResources(@Param('id') id: string, @Body() assignResourcesDto: AssignResourcesDto) {
    return this.tasksService.assignResources(id, assignResourcesDto);
  }

  @Delete(':id/assign/:resourceId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Unassign resource from task' })
  @ApiResponse({ status: 200, description: 'Resource unassigned successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  unassignResource(@Param('id') id: string, @Param('resourceId') resourceId: string) {
    return this.tasksService.unassignResource(id, resourceId);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Delete task' })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async remove(@Param('id') id: string) {
    await this.tasksService.remove(id);
    return { message: 'Task deleted successfully' };
  }
}

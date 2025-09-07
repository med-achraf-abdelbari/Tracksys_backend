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
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { CreateAlertDto } from './dto/alert.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, AlertType, AlertSeverity } from '../common/enums';

@ApiTags('Alerts')
@Controller('alerts')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create system alert' })
  @ApiResponse({ status: 201, description: 'Alert created successfully' })
  create(@Body() createAlertDto: CreateAlertDto) {
    return this.alertsService.create(createAlertDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get system alerts with filtering' })
  @ApiQuery({ name: 'type', required: false, enum: AlertType })
  @ApiQuery({ name: 'severity', required: false, enum: AlertSeverity })
  @ApiQuery({ name: 'unread', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Alerts retrieved successfully' })
  findAll(
    @Query('type') type?: AlertType,
    @Query('severity') severity?: AlertSeverity,
    @Query('unread') unread?: boolean,
    @Request() req?,
  ) {
    return this.alertsService.findAll(type, severity, unread, req.user.userId);
  }

  @Get('critical')
  @ApiOperation({ summary: 'Get critical unread alerts' })
  @ApiResponse({ status: 200, description: 'Critical alerts retrieved successfully' })
  getCriticalAlerts() {
    return this.alertsService.getCriticalAlerts();
  }

  @Get('counts')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get alert counts and statistics' })
  @ApiResponse({ status: 200, description: 'Alert counts retrieved successfully' })
  getAlertCounts() {
    return this.alertsService.getAlertCounts();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get alert by ID' })
  @ApiResponse({ status: 200, description: 'Alert retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Alert not found' })
  findOne(@Param('id') id: string) {
    return this.alertsService.findOne(id);
  }

  @Put(':id/read')
  @ApiOperation({ summary: 'Mark alert as read' })
  @ApiResponse({ status: 200, description: 'Alert marked as read' })
  @ApiResponse({ status: 404, description: 'Alert not found' })
  markAsRead(@Param('id') id: string) {
    return this.alertsService.markAsRead(id);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Delete alert' })
  @ApiResponse({ status: 200, description: 'Alert deleted successfully' })
  @ApiResponse({ status: 404, description: 'Alert not found' })
  async remove(@Param('id') id: string) {
    await this.alertsService.remove(id);
    return { message: 'Alert deleted successfully' };
  }

  @Post('cleanup')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Clean up old read alerts' })
  @ApiResponse({ status: 200, description: 'Old alerts cleaned up' })
  async cleanupOldAlerts(@Query('days') days?: number) {
    const result = await this.alertsService.cleanupOldAlerts(days || 30);
    return { 
      message: 'Old alerts cleaned up successfully', 
      ...result 
    };
  }
}

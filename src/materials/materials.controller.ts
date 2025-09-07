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
import { MaterialsService } from './materials.service';
import {
  CreateMaterialDto,
  UpdateMaterialDto,
  UpdateMaterialStockDto,
  ConsumeMaterialDto,
} from './dto/material.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, MaterialShape } from '../common/enums';

@ApiTags('Materials')
@Controller('materials')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create new material' })
  @ApiResponse({ status: 201, description: 'Material created successfully' })
  create(@Body() createMaterialDto: CreateMaterialDto) {
    return this.materialsService.create(createMaterialDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all materials with stock levels and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'shape', required: false, enum: MaterialShape })
  @ApiQuery({ name: 'lowStock', required: false, type: Boolean })
  @ApiQuery({ name: 'criticalStock', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Materials retrieved successfully' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('shape') shape?: MaterialShape,
    @Query('lowStock') lowStock?: boolean,
    @Query('criticalStock') criticalStock?: boolean,
  ) {
    return this.materialsService.findAll(page, limit, search, shape, lowStock, criticalStock);
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get materials with low stock levels' })
  @ApiResponse({ status: 200, description: 'Low stock materials retrieved successfully' })
  findLowStock() {
    return this.materialsService.findLowStock();
  }

  @Get('critical-stock')
  @ApiOperation({ summary: 'Get materials with critical stock levels' })
  @ApiResponse({ status: 200, description: 'Critical stock materials retrieved successfully' })
  findCriticalStock() {
    return this.materialsService.findCriticalStock();
  }

  @Get('stock-levels')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get detailed stock level information for all materials' })
  @ApiResponse({ status: 200, description: 'Material stock levels retrieved successfully' })
  getStockLevels() {
    return this.materialsService.getMaterialStockLevels();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get material by ID' })
  @ApiResponse({ status: 200, description: 'Material retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  findOne(@Param('id') id: string) {
    return this.materialsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update material' })
  @ApiResponse({ status: 200, description: 'Material updated successfully' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  update(@Param('id') id: string, @Body() updateMaterialDto: UpdateMaterialDto) {
    return this.materialsService.update(id, updateMaterialDto);
  }

  @Put(':id/stock')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update material stock levels' })
  @ApiResponse({ status: 200, description: 'Material stock updated successfully' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  updateStock(@Param('id') id: string, @Body() updateStockDto: UpdateMaterialStockDto) {
    return this.materialsService.updateStock(id, updateStockDto);
  }

  @Post(':id/consume')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Consume material for production' })
  @ApiResponse({ status: 200, description: 'Material consumed successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient material stock' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  consumeMaterial(@Param('id') id: string, @Body() consumeDto: ConsumeMaterialDto) {
    return this.materialsService.consumeMaterial(id, consumeDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Delete material' })
  @ApiResponse({ status: 200, description: 'Material deleted successfully' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async remove(@Param('id') id: string) {
    await this.materialsService.remove(id);
    return { message: 'Material deleted successfully' };
  }
}

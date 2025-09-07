import { IsOptional, IsDateString, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ProjectSummaryQueryDto {
  @ApiPropertyOptional({ description: 'Start date for the report' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for the report' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Specific project ID to filter by' })
  @IsOptional()
  @IsString()
  projectId?: string;
}

export class MaterialUsageQueryDto {
  @ApiPropertyOptional({ description: 'Start date for the report' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for the report' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Specific material ID to filter by' })
  @IsOptional()
  @IsString()
  materialId?: string;
}

export class ResourcePerformanceQueryDto {
  @ApiPropertyOptional({ description: 'Start date for the report' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for the report' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Specific resource ID to filter by' })
  @IsOptional()
  @IsString()
  resourceId?: string;
}

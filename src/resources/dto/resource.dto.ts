import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsArray, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ResourceType } from '../../common/enums';

export class CreateResourceDto {
  @ApiProperty({ description: 'Name of the resource' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Type of resource', enum: ResourceType })
  @IsEnum(ResourceType)
  type: ResourceType;

  @ApiPropertyOptional({ description: 'Whether the resource is available', default: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ description: 'Maintenance schedule for machines' })
  @IsOptional()
  @IsDateString()
  maintenanceSchedule?: Date;

  @ApiPropertyOptional({ description: 'Skills for persons', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];
}

export class UpdateResourceDto extends PartialType(CreateResourceDto) {}

export class UpdateResourceAvailabilityDto {
  @ApiProperty({ description: 'Resource availability status' })
  @IsBoolean()
  isAvailable: boolean;

  @ApiPropertyOptional({ description: 'Maintenance schedule for machines' })
  @IsOptional()
  @IsDateString()
  maintenanceSchedule?: Date;
}

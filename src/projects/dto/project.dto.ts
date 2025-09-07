import { 
  IsString, 
  IsOptional, 
  IsNumber, 
  IsDateString, 
  IsBoolean,
  Min,
  Max
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({ example: 'Manufacturing Project Alpha' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Complete manufacturing setup for new product line' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ example: 'https://drive.google.com/file/d/design-pic' })
  @IsOptional()
  @IsString()
  designPicture?: string;

  @ApiPropertyOptional({ example: 'https://drive.google.com/file/d/design-file' })
  @IsOptional()
  @IsString()
  designFile?: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsString()
  customerId: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  @IsDateString()
  opened: string;

  @ApiProperty({ example: '2025-06-01T00:00:00.000Z' })
  @IsDateString()
  delivery: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  invoiceAmount: number;

  @ApiProperty({ example: 'USD' })
  @IsString()
  currency: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}

export class UpdateProjectDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  designPicture?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  designFile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  delivery?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  invoiceAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}

export class UpdateProjectProgressDto {
  @ApiProperty({ example: 75, minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;
}

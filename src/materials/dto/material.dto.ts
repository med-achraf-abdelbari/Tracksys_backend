import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, Min, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { MaterialShape } from '../../common/enums';

export class CreateMaterialDto {
  @ApiProperty({ description: 'Material name (e.g., Aluminium, Steel)' })
  @IsString()
  @IsNotEmpty()
  material: string;

  @ApiProperty({ description: 'Material type (e.g., C55, 6061, Inox 304)' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Stock quantity' })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({ description: 'Material shape', enum: MaterialShape })
  @IsEnum(MaterialShape)
  shape: MaterialShape;

  @ApiPropertyOptional({ description: 'Available length for bars (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  available_length?: number;

  @ApiPropertyOptional({ description: 'Available area for plates (in square mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  available_area?: number;

  @ApiPropertyOptional({ description: 'Minimum length threshold for bars (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_length?: number;

  @ApiPropertyOptional({ description: 'Minimum area threshold for plates (in square mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_area?: number;

  @ApiPropertyOptional({ description: 'Diameter for cylindrical bars (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  diameter?: number;

  @ApiPropertyOptional({ description: 'Length for cylindrical bars (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  length?: number;

  @ApiPropertyOptional({ description: 'X dimension for plates (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  x?: number;

  @ApiPropertyOptional({ description: 'Y dimension for plates (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  y?: number;

  @ApiPropertyOptional({ description: 'Thickness for plates (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  thickness?: number;
}

export class UpdateMaterialDto extends PartialType(CreateMaterialDto) {}

export class UpdateMaterialStockDto {
  @ApiPropertyOptional({ description: 'Stock quantity' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @ApiPropertyOptional({ description: 'Available length for bars (in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  available_length?: number;

  @ApiPropertyOptional({ description: 'Available area for plates (in square mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  available_area?: number;
}

export class ConsumeMaterialDto {
  @ApiProperty({ description: 'Quantity to consume' })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiPropertyOptional({ description: 'Length to consume (for bars, in mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  length?: number;

  @ApiPropertyOptional({ description: 'Area to consume (for plates, in square mm)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  area?: number;

  @ApiProperty({ description: 'Piece ID this consumption is for' })
  @IsString()
  @IsNotEmpty()
  pieceId: string;
}

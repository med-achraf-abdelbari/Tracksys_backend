import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { PieceStatus } from '../../common/enums';

export class CreatePieceDto {
  @ApiProperty({ description: 'Unique reference identifier for the piece' })
  @IsString()
  @IsNotEmpty()
  reference: string;

  @ApiProperty({ description: 'Name of the piece' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Description of the piece' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Design file URL/path' })
  @IsOptional()
  @IsString()
  designFile?: string;

  @ApiPropertyOptional({ description: 'Design picture URL/path' })
  @IsOptional()
  @IsString()
  designPicture?: string;

  @ApiProperty({ description: 'Material ID' })
  @IsString()
  @IsNotEmpty()
  materialId: string;

  @ApiProperty({ description: 'Material quantity required' })
  @IsNumber()
  @Min(0)
  materialQuantity: number;

  @ApiProperty({ description: 'Piece quantity' })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ description: 'Project ID this piece belongs to' })
  @IsString()
  @IsNotEmpty()
  projectId: string;

  @ApiPropertyOptional({ description: 'Progress percentage (0-100)', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress?: number;

  @ApiPropertyOptional({ description: 'Piece status', enum: PieceStatus, default: PieceStatus.TODO })
  @IsOptional()
  @IsEnum(PieceStatus)
  status?: PieceStatus;
}

export class UpdatePieceDto extends PartialType(CreatePieceDto) {}

export class UpdatePieceProgressDto {
  @ApiProperty({ description: 'Progress percentage (0-100)' })
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;
}

export class UpdatePieceStatusDto {
  @ApiProperty({ description: 'Piece status', enum: PieceStatus })
  @IsEnum(PieceStatus)
  status: PieceStatus;
}

import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ description: 'Comment message' })
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class UpdateCommentDto extends PartialType(CreateCommentDto) {}

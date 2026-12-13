import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAbsenDto {
  @ApiPropertyOptional({ example: 'Bekerja dari rumah', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  catatan?: string;
}

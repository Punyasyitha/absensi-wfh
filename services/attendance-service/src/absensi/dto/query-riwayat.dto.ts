import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

export class QueryRiwayatDto {
  @ApiPropertyOptional({ example: '2026-12-01', description: 'YYYY-MM-DD' })
  @IsOptional()
  @Matches(TANGGAL, { message: 'tanggal_mulai harus berformat YYYY-MM-DD' })
  tanggal_mulai?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'YYYY-MM-DD' })
  @IsOptional()
  @Matches(TANGGAL, { message: 'tanggal_selesai harus berformat YYYY-MM-DD' })
  tanggal_selesai?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;
}

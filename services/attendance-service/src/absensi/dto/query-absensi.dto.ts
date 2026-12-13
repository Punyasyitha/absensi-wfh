import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { StatusAbsen } from '../../common/status-absen.enum';
import { QueryRiwayatDto } from './query-riwayat.dto';

// Filter untuk Admin HRD (monitoring)
export class QueryAbsensiDto extends QueryRiwayatDto {
  @ApiPropertyOptional({ description: 'Filter berdasarkan id_akun karyawan' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id_akun?: number;

  @ApiPropertyOptional({ enum: StatusAbsen })
  @IsOptional()
  @IsEnum(StatusAbsen)
  status?: StatusAbsen;
}

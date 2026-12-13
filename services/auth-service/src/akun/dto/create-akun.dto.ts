import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAkunDto {
  @ApiProperty({ example: 'Budi Santoso' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama!: string;

  @ApiProperty({ example: 'budi@perusahaan.com' })
  @IsEmail()
  @MaxLength(120)
  email!: string;

  @ApiProperty({ example: 'Rahasia123', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72) // batas aman untuk bcrypt
  password!: string;

  @ApiPropertyOptional({ example: 'Staff IT' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  posisi?: string;

  @ApiPropertyOptional({ example: 'Teknologi Informasi' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  departemen?: string;
}

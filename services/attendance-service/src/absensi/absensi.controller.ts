import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import type { JwtUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/role.enum';
import { AbsensiService } from './absensi.service';
import { CreateAbsenDto } from './dto/create-absen.dto';
import { QueryAbsensiDto } from './dto/query-absensi.dto';
import { QueryRiwayatDto } from './dto/query-riwayat.dto';
import type { UploadedFoto } from './upload.util';

// Catatan: sengaja TIDAK ada endpoint ubah/hapus absensi (admin hanya melihat)
@ApiTags('absensi')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('absensi')
export class AbsensiController {
  constructor(private readonly absensiService: AbsensiService) {}

  @Post()
  @Roles(Role.KARYAWAN)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['foto'],
      properties: {
        foto: { type: 'string', format: 'binary', description: 'JPG/PNG/WEBP, maks 2 MB' },
        catatan: { type: 'string', example: 'Bekerja dari rumah' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('foto'))
  absen(
    @CurrentUser() user: JwtUser,
    @UploadedFile() foto: UploadedFoto | undefined,
    @Body() dto: CreateAbsenDto,
  ) {
    return this.absensiService.absen(user, foto, dto);
  }

  @Get('me/hari-ini')
  @Roles(Role.KARYAWAN)
  hariIni(@CurrentUser() user: JwtUser) {
    return this.absensiService.hariIni(user);
  }

  @Get('me')
  @Roles(Role.KARYAWAN)
  riwayatSaya(@CurrentUser() user: JwtUser, @Query() query: QueryRiwayatDto) {
    return this.absensiService.riwayatSaya(user, query);
  }

  @Get()
  @Roles(Role.ADMIN_HRD)
  semua(@Query() query: QueryAbsensiDto) {
    return this.absensiService.semua(query);
  }

  @Get(':id/foto')
  @Roles(Role.KARYAWAN, Role.ADMIN_HRD)
  async foto(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    const { stream, mime } = await this.absensiService.bukaFoto(id, user);
    return new StreamableFile(stream, { type: mime, disposition: 'inline' });
  }
}

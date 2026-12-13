import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import type { JwtUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/role.enum';
import { AkunService } from './akun.service';
import { CreateAkunDto } from './dto/create-akun.dto';
import { QueryAkunDto } from './dto/query-akun.dto';
import { UpdateAkunDto } from './dto/update-akun.dto';

@ApiTags('akun (khusus Admin HRD)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_HRD)
@Controller('akun')
export class AkunController {
  constructor(private readonly akunService: AkunService) {}

  @Post()
  create(@Body() dto: CreateAkunDto) {
    return this.akunService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryAkunDto) {
    return this.akunService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.akunService.findKaryawan(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAkunDto) {
    return this.akunService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    return this.akunService.remove(id, user.id_akun);
  }
}

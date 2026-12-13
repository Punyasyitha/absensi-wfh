import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AkunService } from '../akun/akun.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly akunService: AkunService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const akun = await this.akunService.findByEmailWithPassword(dto.email);
    // Pesan sengaja sama untuk email salah / password salah / akun nonaktif
    const gagal = new UnauthorizedException('Email atau password salah');
    if (!akun || !akun.is_active) throw gagal;
    const cocok = await bcrypt.compare(dto.password, akun.password_hash);
    if (!cocok) throw gagal;

    const access_token = await this.jwtService.signAsync({
      sub: akun.id_akun,
      role: akun.role,
    });
    return {
      access_token,
      akun: {
        id_akun: akun.id_akun,
        nama: akun.nama,
        email: akun.email,
        role: akun.role,
      },
    };
  }

  async me(id_akun: number) {
    return this.akunService.findById(id_akun);
  }
}

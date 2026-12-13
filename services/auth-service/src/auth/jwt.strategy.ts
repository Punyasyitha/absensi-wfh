import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AkunService } from '../akun/akun.service';
import { Role } from '../common/role.enum';

interface JwtPayload {
  sub: number;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly akunService: AkunService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Cek ke database setiap request agar akun yang dinonaktifkan langsung ditolak
  async validate(payload: JwtPayload) {
    const akun = await this.akunService.findById(payload.sub);
    if (!akun || !akun.is_active) {
      throw new UnauthorizedException('Akun tidak aktif');
    }
    return { id_akun: akun.id_akun, role: akun.role };
  }
}

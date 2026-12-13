import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from '../common/role.enum';

interface JwtPayload {
  sub: number;
  role: Role;
}

// Token diterbitkan oleh Auth Service. Di sini hanya diverifikasi dengan secret yang sama
// (tanpa memanggil service lain).
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: JwtPayload) {
    return { id_akun: Number(payload.sub), role: payload.role };
  }
}

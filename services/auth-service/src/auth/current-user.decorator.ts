import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../common/role.enum';

export interface JwtUser {
  id_akun: number;
  role: Role;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUser =>
    ctx.switchToHttp().getRequest().user,
);

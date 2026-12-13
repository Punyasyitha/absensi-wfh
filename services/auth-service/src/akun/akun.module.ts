import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AkunController } from './akun.controller';
import { Akun } from './akun.entity';
import { AkunService } from './akun.service';

@Module({
  imports: [TypeOrmModule.forFeature([Akun])],
  controllers: [AkunController],
  providers: [AkunService],
  exports: [AkunService],
})
export class AkunModule {}

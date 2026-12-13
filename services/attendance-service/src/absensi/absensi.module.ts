import { BadRequestException, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { TypeOrmModule } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { AbsenKehadiran } from './absen-kehadiran.entity';
import { AbsensiController } from './absensi.controller';
import { AbsensiService } from './absensi.service';
import { EKSTENSI, folderUpload } from './upload.util';

@Module({
  imports: [
    TypeOrmModule.forFeature([AbsenKehadiran]),
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const folder = folderUpload(config);
        mkdirSync(folder, { recursive: true });
        const maksMb = Number(config.get('MAX_UPLOAD_MB') ?? 2);
        return {
          storage: diskStorage({
            destination: folder,
            // Nama file diacak; ekstensi ditentukan dari tipe, bukan dari nama asli klien
            filename: (_req, file, cb) => cb(null, `${randomUUID()}${EKSTENSI[file.mimetype]}`),
          }),
          limits: { fileSize: maksMb * 1024 * 1024, files: 1 },
          fileFilter: (_req, file, cb) => {
            if (EKSTENSI[file.mimetype]) return cb(null, true);
            cb(new BadRequestException('Foto harus berformat JPG, PNG, atau WEBP'), false);
          },
        };
      },
    }),
  ],
  controllers: [AbsensiController],
  providers: [AbsensiService],
})
export class AbsensiModule {}

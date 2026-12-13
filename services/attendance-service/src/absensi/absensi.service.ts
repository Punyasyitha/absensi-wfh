import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createReadStream, existsSync } from 'fs';
import { open, unlink } from 'fs/promises';
import { extname, join } from 'path';
import { Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import type { JwtUser } from '../auth/current-user.decorator';
import { Role } from '../common/role.enum';
import { StatusAbsen } from '../common/status-absen.enum';
import { jamKeMenit, waktuLokal } from '../common/waktu.util';
import { AbsenKehadiran } from './absen-kehadiran.entity';
import { CreateAbsenDto } from './dto/create-absen.dto';
import { QueryAbsensiDto } from './dto/query-absensi.dto';
import { QueryRiwayatDto } from './dto/query-riwayat.dto';
import {
  folderUpload,
  isiFileGambarValid,
  MIME_DARI_EKSTENSI,
  UploadedFoto,
} from './upload.util';

@Injectable()
export class AbsensiService {
  private readonly zona: string;
  private readonly batasTerlambatMenit: number;
  private readonly folder: string;

  constructor(
    @InjectRepository(AbsenKehadiran) private readonly repo: Repository<AbsenKehadiran>,
    config: ConfigService,
  ) {
    this.zona = config.get<string>('TIMEZONE') ?? 'Asia/Jakarta';
    this.batasTerlambatMenit = jamKeMenit(config.get<string>('LATE_AFTER') ?? '09:00');
    this.folder = folderUpload(config);
  }

  // Bentuk respons: tambahkan jam lokal dan alamat foto
  private tampil(a: AbsenKehadiran) {
    const w = waktuLokal(new Date(a.waktu_absensi), this.zona);
    return {
      ...a,
      jam_absensi_wib: w.jamTampil,
      foto_url: `/absensi/${a.id_kehadiran}/foto`,
    };
  }

  async absen(user: JwtUser, foto: UploadedFoto | undefined, dto: CreateAbsenDto) {
    if (!foto) {
      throw new BadRequestException('Foto bukti wajib diunggah (field: foto)');
    }
    try {
      if (!(await this.fotoAsli(foto.path))) {
        throw new BadRequestException('File bukan gambar JPG, PNG, atau WEBP yang valid');
      }

      // Waktu SELALU diambil dari server
      const sekarang = new Date();
      const lokal = waktuLokal(sekarang, this.zona);

      if (await this.repo.exists({ where: { id_akun: user.id_akun, tgl_absensi: lokal.tanggal } })) {
        throw new ConflictException('Anda sudah absen hari ini');
      }

      const status =
        lokal.jam * 60 + lokal.menit > this.batasTerlambatMenit
          ? StatusAbsen.LATE
          : StatusAbsen.ON_TIME;

      try {
        const saved = await this.repo.save(
          this.repo.create({
            id_akun: user.id_akun,
            tgl_absensi: lokal.tanggal,
            waktu_absensi: sekarang,
            status,
            bukti_foto: foto.filename,
            catatan: dto.catatan ?? null,
          }),
        );
        return this.tampil(saved);
      } catch (e: any) {
        // Dua request bersamaan: constraint UNIQUE di database yang memutuskan
        const kode = e?.code ?? e?.driverError?.code;
        if (kode === 'ER_DUP_ENTRY') throw new ConflictException('Anda sudah absen hari ini');
        throw e;
      }
    } catch (err) {
      await unlink(foto.path).catch(() => undefined); // jangan tinggalkan file yatim
      throw err;
    }
  }

  private async fotoAsli(path: string): Promise<boolean> {
    const fh = await open(path, 'r');
    try {
      const buf = Buffer.alloc(12);
      await fh.read(buf, 0, 12, 0);
      return isiFileGambarValid(buf);
    } finally {
      await fh.close();
    }
  }

  async hariIni(user: JwtUser) {
    const { tanggal } = waktuLokal(new Date(), this.zona);
    const data = await this.repo.findOne({ where: { id_akun: user.id_akun, tgl_absensi: tanggal } });
    return { tanggal, sudah_absen: !!data, data: data ? this.tampil(data) : null };
  }

  private filterTanggal(q: QueryRiwayatDto): FindOptionsWhere<AbsenKehadiran> {
    const { tanggal_mulai: a, tanggal_selesai: b } = q;
    if (a && b && a > b) {
      throw new BadRequestException('tanggal_mulai tidak boleh setelah tanggal_selesai');
    }
    if (a && b) return { tgl_absensi: Between(a, b) };
    if (a) return { tgl_absensi: MoreThanOrEqual(a) };
    if (b) return { tgl_absensi: LessThanOrEqual(b) };
    return {};
  }

  private async daftar(where: FindOptionsWhere<AbsenKehadiran>, q: QueryRiwayatDto) {
    const [rows, total] = await this.repo.findAndCount({
      where,
      order: { tgl_absensi: 'DESC', id_kehadiran: 'DESC' },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    });
    return {
      data: rows.map((r) => this.tampil(r)),
      meta: { total, page: q.page, limit: q.limit, total_pages: Math.ceil(total / q.limit) },
    };
  }

  // Riwayat milik karyawan yang sedang login
  riwayatSaya(user: JwtUser, q: QueryRiwayatDto) {
    return this.daftar({ ...this.filterTanggal(q), id_akun: user.id_akun }, q);
  }

  // Monitoring Admin HRD (view-only)
  semua(q: QueryAbsensiDto) {
    const where: FindOptionsWhere<AbsenKehadiran> = { ...this.filterTanggal(q) };
    if (q.id_akun) where.id_akun = q.id_akun;
    if (q.status) where.status = q.status;
    return this.daftar(where, q);
  }

  // Foto hanya boleh dilihat pemiliknya atau Admin HRD
  async bukaFoto(id: number, user: JwtUser) {
    const absen = await this.repo.findOne({ where: { id_kehadiran: id } });
    if (!absen) throw new NotFoundException('Data absensi tidak ditemukan');
    if (user.role !== Role.ADMIN_HRD && absen.id_akun !== user.id_akun) {
      throw new ForbiddenException('Tidak berhak melihat foto ini');
    }
    const path = join(this.folder, absen.bukti_foto);
    if (!existsSync(path)) throw new NotFoundException('File foto tidak ditemukan');
    const mime = MIME_DARI_EKSTENSI[extname(path).toLowerCase()] ?? 'application/octet-stream';
    return { stream: createReadStream(path), mime };
  }
}

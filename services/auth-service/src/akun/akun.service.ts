import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Role } from '../common/role.enum';
import { Akun } from './akun.entity';
import { CreateAkunDto } from './dto/create-akun.dto';
import { QueryAkunDto } from './dto/query-akun.dto';
import { UpdateAkunDto } from './dto/update-akun.dto';

@Injectable()
export class AkunService implements OnModuleInit {
  private readonly logger = new Logger(AkunService.name);

  constructor(
    @InjectRepository(Akun) private readonly repo: Repository<Akun>,
    private readonly config: ConfigService,
  ) {}

  // Seed: buat satu akun Admin HRD jika belum ada
  async onModuleInit() {
    const adaAdmin = await this.repo.count({ where: { role: Role.ADMIN_HRD } });
    if (adaAdmin > 0) return;
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL / ADMIN_PASSWORD belum diisi, akun admin tidak dibuat');
      return;
    }
    await this.repo.save(
      this.repo.create({
        nama: this.config.get<string>('ADMIN_NAME') ?? 'Admin HRD',
        email: email.toLowerCase(),
        password_hash: await bcrypt.hash(password, 10),
        role: Role.ADMIN_HRD,
        posisi: 'HRD',
        departemen: 'Human Resources',
      }),
    );
    this.logger.log(`Akun Admin HRD dibuat: ${email}`);
  }

  async create(dto: CreateAkunDto) {
    const email = dto.email.toLowerCase();
    if (await this.repo.exists({ where: { email } })) {
      throw new ConflictException('Email sudah terdaftar');
    }
    // Role dipaksa KARYAWAN: admin tidak bisa dibuat lewat API
    const saved = await this.repo.save(
      this.repo.create({
        nama: dto.nama,
        email,
        password_hash: await bcrypt.hash(dto.password, 10),
        role: Role.KARYAWAN,
        posisi: dto.posisi ?? null,
        departemen: dto.departemen ?? null,
      }),
    );
    return this.findKaryawan(saved.id_akun);
  }

  async findAll(query: QueryAkunDto) {
    const base: FindOptionsWhere<Akun> = { role: Role.KARYAWAN };
    const where: FindOptionsWhere<Akun>[] = query.search
      ? [
          { ...base, nama: Like(`%${query.search}%`) },
          { ...base, email: Like(`%${query.search}%`) },
        ]
      : [base];
    const [data, total] = await this.repo.findAndCount({
      where,
      order: { id_akun: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return {
      data,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        total_pages: Math.ceil(total / query.limit),
      },
    };
  }

  // Dipakai Admin HRD: hanya akun ber-role KARYAWAN
  async findKaryawan(id: number) {
    const akun = await this.repo.findOne({ where: { id_akun: id, role: Role.KARYAWAN } });
    if (!akun) throw new NotFoundException('Karyawan tidak ditemukan');
    return akun;
  }

  // Dipakai proses autentikasi: semua role
  async findById(id: number) {
    return this.repo.findOne({ where: { id_akun: id } });
  }

  // Untuk login: ambil juga password_hash (disembunyikan secara default)
  async findByEmailWithPassword(email: string) {
    return this.repo
      .createQueryBuilder('a')
      .addSelect('a.password_hash')
      .where('a.email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  async update(id: number, dto: UpdateAkunDto) {
    const akun = await this.findKaryawan(id);
    const { password, ...rest } = dto;
    Object.assign(akun, rest);
    if (password) akun.password_hash = await bcrypt.hash(password, 10);
    await this.repo.save(akun);
    return this.findKaryawan(id);
  }

  // Soft delete: akun dinonaktifkan, riwayat absen tetap utuh
  async remove(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException('Tidak dapat menonaktifkan akun sendiri');
    }
    const akun = await this.findKaryawan(id);
    akun.is_active = false;
    await this.repo.save(akun);
    return { message: 'Karyawan dinonaktifkan' };
  }
}

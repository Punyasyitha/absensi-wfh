import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { StatusAbsen } from '../common/status-absen.enum';

// Satu karyawan hanya boleh punya satu absen per tanggal (dijaga langsung oleh database)
@Entity('absen_kehadiran')
@Unique('uq_akun_tanggal', ['id_akun', 'tgl_absensi'])
export class AbsenKehadiran {
  @PrimaryGeneratedColumn({ name: 'id_kehadiran' })
  id_kehadiran!: number;

  // Referensi logis ke akun.id_akun di auth_db (bukan foreign key karena beda database)
  @Column({ type: 'int' })
  id_akun!: number;

  // Tanggal hari kerja menurut WIB, format YYYY-MM-DD
  @Index()
  @Column({ type: 'date' })
  tgl_absensi!: string;

  // Momen absen, disimpan UTC, diisi oleh server
  @Column({ type: 'datetime' })
  waktu_absensi!: Date;

  @Column({ type: 'enum', enum: StatusAbsen })
  status!: StatusAbsen;

  // Nama file foto di folder uploads
  @Column({ type: 'varchar', length: 255 })
  bukti_foto!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  catatan!: string | null;

  @CreateDateColumn({ type: 'datetime' })
  created_at!: Date;
}

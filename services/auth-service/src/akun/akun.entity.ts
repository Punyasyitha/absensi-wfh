import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from '../common/role.enum';

@Entity('akun')
export class Akun {
  @PrimaryGeneratedColumn({ name: 'id_akun' })
  id_akun!: number;

  @Column({ type: 'varchar', length: 100 })
  nama!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  email!: string;

  // select: false -> tidak ikut terbaca di query biasa (tidak bocor ke respons API)
  @Column({ type: 'varchar', length: 255, select: false })
  password_hash!: string;

  @Column({ type: 'enum', enum: Role, default: Role.KARYAWAN })
  role!: Role;

  @Column({ type: 'varchar', length: 100, nullable: true })
  posisi!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  departemen!: string | null;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'datetime' })
  created_at!: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at!: Date;
}

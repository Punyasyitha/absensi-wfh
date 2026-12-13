import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AkunModule } from './akun/akun.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        host: config.get<string>('DB_HOST') ?? 'localhost',
        port: Number(config.get('DB_PORT') ?? 3306),
        username: config.get<string>('DB_USER') ?? 'root',
        password: config.get<string>('DB_PASSWORD') ?? '',
        database: config.get<string>('DB_NAME') ?? 'auth_db',
        autoLoadEntities: true,
        synchronize: (config.get<string>('DB_SYNC') ?? 'false') === 'true',
        timezone: 'Z',
        extra: { allowPublicKeyRetrieval: true },
      }),
    }),
    AkunModule,
    AuthModule,
  ],
})
export class AppModule {}

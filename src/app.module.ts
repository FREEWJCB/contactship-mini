import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScheduleModule } from '@nestjs/schedule';
import { Dialect } from 'sequelize';
import { LeadModule } from '@/modules/lead/lead.module';
import { Lead } from '@/modules/lead/schemas/lead.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    SequelizeModule.forRoot({
      dialect: 'postgres' as Dialect,
      host: process.env['DB_HOST'],
      port: Number(process.env['DB_PORT']),
      username: process.env['DB_USERNAME'],
      password: process.env['DB_PASSWORD'],
      database: [process.env['DB_PREFIX'], process.env['APP_STAGE']].join('_'),
      logging: process.env['APP_STAGE'] === 'development',
      models: [Lead],
      autoLoadModels: true,
      synchronize: process.env['DB_SYNC'] === 'true',
    }),
    LeadModule,
  ],
})
/**
 * Módulo raíz de la aplicación.
 * - Carga configuración global (`ConfigModule`).
 * - Inicializa Sequelize (PostgreSQL) usando variables de entorno.
 * - Registra módulos de lead.
 */
export class AppModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScheduleModule } from '@nestjs/schedule';
import { Dialect } from 'sequelize';
import { APP_GUARD } from '@nestjs/core';
import { LeadModule } from '@/modules/lead/lead.module';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { AuthModule } from '@/modules/auth/auth.module';
import { CacheModule } from '@/modules/cache/cache.module';
import { QueueModule } from '@/modules/queue/queue.module';
import { SyncModule } from '@/modules/sync/sync.module';
import { ApiKeyGuard } from '@/modules/auth/guards/api-key.guard';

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
    CacheModule,
    QueueModule,
    AuthModule,
    SyncModule,
    LeadModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
})
/**
 * Módulo raíz de la aplicación.
 * - Carga configuración global (`ConfigModule`).
 * - Inicializa Sequelize (PostgreSQL) usando variables de entorno.
 * - Registra módulos de cache, colas, autenticación, sincronización y lead.
 * - Aplica un guard global para validar `API_KEY` en todas las rutas.
 */
export class AppModule {}

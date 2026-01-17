import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const LEAD_SUMMARIZE_QUEUE = 'lead-summarize';
export const LEAD_SYNC_QUEUE = 'lead-sync';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      // Configuración de conexión a Redis usada por Bull (colas)
      // Los valores provienen de `ConfigService` y permiten usar password opcional
      useFactory: (configService: ConfigService) => {
        const redisHost = configService.get<string>('REDIS_HOST', 'localhost');
        const redisPort = configService.get<number>('REDIS_PORT', 6379);
        const redisPassword = configService.get<string>('REDIS_PASSWORD');

        return {
          redis: {
            host: redisHost,
            port: redisPort,
            ...(redisPassword && { password: redisPassword }),
          },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      {
        name: LEAD_SUMMARIZE_QUEUE,
      },
      {
        name: LEAD_SYNC_QUEUE,
      },
    ),
  ],
  exports: [BullModule],
})
export class QueueModule {}

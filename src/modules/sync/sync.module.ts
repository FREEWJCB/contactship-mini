import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { QueueModule } from '@/modules/queue/queue.module';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { SyncService } from '@/modules/sync/services/sync.service';
import { RandomUserService } from '@/modules/sync/services/random-user.service';
import { LeadSyncProcessor } from '@/modules/sync/processors/lead-sync.processor';
import { LeadSyncScheduler } from '@/modules/sync/schedulers/lead-sync.scheduler';

@Module({
  imports: [SequelizeModule.forFeature([Lead]), QueueModule],
  providers: [
    SyncService,
    RandomUserService,
    LeadSyncProcessor,
    LeadSyncScheduler,
  ],
  exports: [SyncService],
})
export class SyncModule {}

// Módulo de sincronización: orquesta la obtención de usuarios externos,
// la creación de leads y la programación periódica (scheduler + processor).

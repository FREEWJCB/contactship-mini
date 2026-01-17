import { Module } from '@nestjs/common';
import { QueueModule } from '@/modules/queue/queue.module';
import { LeadModule } from '@/modules/lead/lead.module';
import { AiModule } from '@/modules/ai/ai.module';
import { SyncService } from '@/modules/sync/services/sync.service';
import { RandomUserService } from '@/modules/sync/services/random-user.service';
import { LeadSyncProcessor } from '@/modules/sync/processors/lead-sync.processor';
import { LeadSyncScheduler } from '@/modules/sync/schedulers/lead-sync.scheduler';

@Module({
  imports: [LeadModule, QueueModule, AiModule],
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

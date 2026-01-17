import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { SyncService } from '@/modules/sync/services/sync.service';
import { LEAD_SYNC_QUEUE } from '@/modules/queue/queue.module';

interface SyncJobData {
  count?: number;
}

@Processor(LEAD_SYNC_QUEUE)
export class LeadSyncProcessor {
  private readonly logger = new Logger(LeadSyncProcessor.name);

  constructor(private readonly syncService: SyncService) {}

  @Process('sync')
  async handleSync(job: Job<SyncJobData>): Promise<void> {
    const count = job.data.count || 10;
    // Procesador que encola la sincronización de leads desde la API externa
    this.logger.log(`Processing sync job for ${count} leads`);

    try {
      const result = await this.syncService.syncLeads(count);
      this.logger.log(
        `Sync job completed: ${result.created} created, ${result.skipped} skipped`,
      );
    } catch (error) {
      this.logger.error('Error processing sync job:', error);
      throw error;
    }
  }
}

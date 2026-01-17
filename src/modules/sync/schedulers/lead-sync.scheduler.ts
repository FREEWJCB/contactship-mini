import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { ConfigService } from '@nestjs/config';
import { LEAD_SYNC_QUEUE } from '@/modules/queue/queue.module';

@Injectable()
export class LeadSyncScheduler implements OnModuleInit {
  private readonly logger = new Logger(LeadSyncScheduler.name);
  private readonly jobName = 'lead_sync_job';

  constructor(
    @InjectQueue(LEAD_SYNC_QUEUE)
    private readonly syncQueue: Queue,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    const minutes = this.configService.get<number>('SYNC_INTERVAL_MINUTES', 60);
    const cronExpression = this.buildCronExpression(minutes);

    // Crea y registra el job CRON que encolará periódicamente la sincronización
    const job = new CronJob(cronExpression, () => {
      this.handleCron().catch((err) => this.logger.error(err));
    });

    this.schedulerRegistry.addCronJob(this.jobName, job);
    job.start();

    this.logger.log(
      `Lead sync scheduled with expression "${cronExpression}" (SYNC_INTERVAL_MINUTES=${minutes})`,
    );
  }

  private buildCronExpression(minutes: number): string {
    const m = Number(minutes) || 60;

    if (m <= 0) return '0 * * * *';

    if (m < 60) {
      return `*/${m} * * * *`;
    }

    if (m % 60 === 0) {
      const hours = m / 60;
      return `0 */${hours} * * *`;
    }

    return '0 * * * *';
  }

  async handleCron(): Promise<void> {
    // Añade el job de sincronización a la cola para ejecución asíncrona
    this.logger.log('Scheduling lead synchronization job');

    try {
      await this.syncQueue.add('sync', { count: 10 });
      this.logger.log('Lead synchronization job added to queue');
    } catch (error) {
      this.logger.error('Error scheduling lead sync job:', error);
    }
  }
}

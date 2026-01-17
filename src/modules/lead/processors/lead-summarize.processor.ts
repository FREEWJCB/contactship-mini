import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiService } from '@/modules/ai/services/ai.service';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { LEAD_SUMMARIZE_QUEUE } from '@/modules/queue/queue.module';
import { CacheService } from '@/modules/cache/services/cache.service';

interface SummarizeJobData {
  leadId: string;
}

@Processor(LEAD_SUMMARIZE_QUEUE)
export class LeadSummarizeProcessor {
  private readonly logger = new Logger(LeadSummarizeProcessor.name);

  constructor(
    @InjectModel(Lead)
    private readonly leadModel: typeof Lead,
    private readonly aiService: AiService,
    private readonly cacheService: CacheService,
  ) {}

  @Process('summarize')
  async handleSummarize(job: Job<SummarizeJobData>): Promise<void> {
    const { leadId } = job.data;
    // Procesador de la cola `lead-summarize`: toma el lead, pide a `AiService`
    // un resumen y actualiza el registro.
    this.logger.log(`Processing summarize job for lead ${leadId}`);

    try {
      // Recupera el lead y solicita al servicio de IA el resumen
      const lead = await this.leadModel.findByPk(leadId);

      if (!lead) {
        throw new Error(`Lead with id ${leadId} not found`);
      }

      const result = await this.aiService.generateLeadSummary(lead);

      // Actualiza el lead con el resumen y la próxima acción
      await lead.update({
        summary: result.summary,
        next_action: result.next_action,
      });

      // invalidate cache for this lead so subsequent reads fetch updated data
      try {
        const cacheKey = this.cacheService.generateKey('lead', leadId);
        await this.cacheService.del(cacheKey);
      } catch (err) {
        this.logger.warn(
          `Failed to invalidate cache for lead ${leadId}: ${err}`,
        );
      }

      this.logger.log(`Successfully generated summary for lead ${leadId}`);
    } catch (error) {
      this.logger.error(
        `Error processing summarize job for lead ${leadId}:`,
        error,
      );
      throw error;
    }
  }
}

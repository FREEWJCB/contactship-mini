import { Injectable, Logger } from '@nestjs/common';
import { RandomUserService } from '@/modules/sync/services/random-user.service';
import { LeadSource } from '@/modules/lead/enums/lead-source.enum';
import { LeadRepository } from '@/modules/lead/repositories/lead.repository';
import { AiService } from '@/modules/ai/services/ai.service';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly leadRepository: LeadRepository,
    private readonly randomUserService: RandomUserService,
    private readonly aiService: AiService,
  ) {}

  async syncLeads(
    count: number = 10,
  ): Promise<{ created: number; skipped: number }> {
    // Inicia el proceso de sincronización desde Random User API
    // Devuelve estadísticas de cuántos leads se crearon y cuántos se saltaron
    this.logger.log(`Starting sync of ${count} leads from Random User API`);

    const users = await this.randomUserService.fetchUsers(count);
    let created = 0;
    let skipped = 0;

    for (const user of users) {
      try {
        // Verifica duplicados por email y crea nuevos leads
        const existingLead = await this.leadRepository.findOne({
          key: 'email',
          value: user.email,
        });

        if (existingLead) {
          this.logger.debug(
            `Lead with email ${user.email} already exists, skipping`,
          );
          skipped++;
          continue;
        }

        const creationAttributes = {
          first_name: user.name.first,
          last_name: user.name.last,
          email: user.email,
          phone: user.phone,
          source: LeadSource.EXTERNAL,
          external_id: user.id?.value,
        };

        const lead = await this.leadRepository.create(creationAttributes);

        // Generate summary and next action via AI service and persist
        try {
          const result = await this.aiService.generateLeadSummary(lead);
          await this.leadRepository.update(lead.id, {
            summary: result.summary,
            next_action: result.next_action,
          });
          console.log(`AI summary generated for lead ${user.email}`);
        } catch (aiError) {
          this.logger.warn(
            `AI summary generation failed for ${user.email}: ${aiError}`,
          );
        }

        created++;
        this.logger.debug(`Created lead for ${user.email}`);
      } catch (error) {
        this.logger.error(`Error creating lead for ${user.email}:`, error);
        skipped++;
      }
    }

    this.logger.log(`Sync completed: ${created} created, ${skipped} skipped`);

    return { created, skipped };
  }
}

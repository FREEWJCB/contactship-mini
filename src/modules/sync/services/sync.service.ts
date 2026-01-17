import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreationAttributes } from 'sequelize';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { RandomUserService } from '@/modules/sync/services/random-user.service';
import { LeadSource } from '@/modules/lead/enums/lead-source.enum';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    @InjectModel(Lead)
    private readonly leadModel: typeof Lead,
    private readonly randomUserService: RandomUserService,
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
        const existingLead = await this.leadModel.findOne({
          where: { email: user.email },
        });

        if (existingLead) {
          this.logger.debug(
            `Lead with email ${user.email} already exists, skipping`,
          );
          skipped++;
          continue;
        }

        const creationAttributes: Omit<
          CreationAttributes<Lead>,
          'id' | 'created_at' | 'updated_at' | 'deleted_at'
        > = {
          first_name: user.name.first,
          last_name: user.name.last,
          email: user.email,
          phone: user.phone,
          source: LeadSource.EXTERNAL,
          external_id: user.id?.value,
        };
        await this.leadModel.create(
          creationAttributes as unknown as CreationAttributes<Lead>,
        );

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

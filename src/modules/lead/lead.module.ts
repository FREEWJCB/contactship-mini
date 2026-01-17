import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { LeadController } from '@/modules/lead/controllers/lead.controller';
import { CreateLeadController } from '@/modules/lead/controllers/create-lead.controller';
import { LeadService } from '@/modules/lead/services/lead.service';
import { LeadRepository } from '@/modules/lead/repositories/lead.repository';
import { CacheModule } from '@/modules/cache/cache.module';

@Module({
  imports: [SequelizeModule.forFeature([Lead]), CacheModule],
  controllers: [LeadController, CreateLeadController],
  providers: [LeadService, LeadRepository],
  exports: [LeadService, LeadRepository],
})
export class LeadModule {}

/**
 * Módulo principal de `Lead`.
 * - Registra el modelo Sequelize `Lead`.
 * - Provee controladores para crear y consultar leads.
 * - Expone el servicio y el repositorio para uso por otros módulos.
 */

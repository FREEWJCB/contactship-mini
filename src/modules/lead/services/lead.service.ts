import { Injectable, Logger, ConflictException } from '@nestjs/common';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { LeadRepository } from '@/modules/lead/repositories/lead.repository';
import { LeadCreateDto } from '@/modules/lead/dtos/lead.create.dto';
import { WhereOptions } from 'sequelize';

@Injectable()
export class LeadService {
  private readonly cachePrefix = 'lead';
  private readonly logger = new Logger(LeadService.name);

  constructor(private readonly leadRepository: LeadRepository) {}
  public async create(body: LeadCreateDto): Promise<Lead> {
    const whereOptions: WhereOptions<Lead> = {
      email: body.email,
    };

    const existingLead = await this.leadRepository.findOne(whereOptions);

    if (existingLead) {
      throw new ConflictException(
        `Lead with email ${body.email} already exists`,
      );
    }

    // Crea un nuevo lead en la base de datos
    const lead = await this.leadRepository.create(body.toPartial());
    return lead;
  }
}

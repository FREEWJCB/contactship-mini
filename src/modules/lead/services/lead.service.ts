import { Injectable, Logger, ConflictException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { LeadRepository } from '@/modules/lead/repositories/lead.repository';
import { LeadCreateDto } from '@/modules/lead/dtos/lead.create.dto';
import { CacheService } from '@/modules/cache/services/cache.service';
import { LEAD_SUMMARIZE_QUEUE } from '@/modules/queue/queue.module';
import { FindOptions, WhereOptions } from 'sequelize';

@Injectable()
export class LeadService {
  private readonly cachePrefix = 'lead';
  private readonly logger = new Logger(LeadService.name);

  constructor(
    private readonly leadRepository: LeadRepository,
    private readonly cacheService: CacheService,
    @InjectQueue(LEAD_SUMMARIZE_QUEUE)
    private readonly summarizeQueue: Queue,
  ) {}

  public async findAll(options?: FindOptions<Lead>): Promise<Lead[]> {
    // Devuelve todos los leads con opciones de consulta opcionales
    return this.leadRepository.findAll(options);
  }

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

  public async read(id: string, useCache: boolean = true): Promise<Lead> {
    const cacheKey = this.cacheService.generateKey(this.cachePrefix, id);
    if (useCache) {
      const cachedLead = await this.cacheService.get<Lead>(cacheKey);
      if (cachedLead) {
        return cachedLead;
      }
    }

    const lead = await this.leadRepository.findOrFail(id);

    if (useCache) {
      const ttl = 300;
      const saved = await this.cacheService.set(cacheKey, lead, ttl);
      this.logger.log(
        `Lead cache set ${cacheKey} => ${saved ? 'saved' : 'missing'}`,
      );
    }

    return lead;
  }

  public async invalidateCache(id: string): Promise<void> {
    const cacheKey = this.cacheService.generateKey(this.cachePrefix, id);
    await this.cacheService.del(cacheKey);
  }

  public async queueSummarize(leadId: string): Promise<void> {
    this.logger.log(`Queueing summarize job for lead ${leadId}`);
    await this.summarizeQueue.add('summarize', { leadId });
  }
}

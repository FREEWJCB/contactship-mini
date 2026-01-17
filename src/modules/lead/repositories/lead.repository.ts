import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FindOptions, WhereOptions, CreationAttributes } from 'sequelize';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { ModelNotFoundException } from '@/modules/_global/exceptions/model.not.found.exception';
import {
  isFindKeyValue,
  type FindKeyValue,
} from '@/modules/_global/interfaces/queries';

@Injectable()
export class LeadRepository {
  constructor(
    @InjectModel(Lead)
    private readonly leadModel: typeof Lead,
  ) {}

  public async findAll(options?: FindOptions<Lead>): Promise<Lead[]> {
    // Devuelve todos los registros de la entidad `Lead`
    // `options` permite filtros, paginación y relaciones cuando se necesite
    return this.leadModel.findAll(options);
  }

  public async findOne(
    where: FindKeyValue<Lead> | WhereOptions<Lead> | string,
    options?: Omit<FindOptions<Lead>, 'where'>,
  ): Promise<Lead | null> {
    let whereClause: WhereOptions<Lead>;

    // Soportamos tres formas de especificar la condición `where`:
    // - cadena (id)
    // - objeto { key, value } (FindKeyValue)
    // - objeto `WhereOptions` de Sequelize
    if (typeof where === 'string') {
      whereClause = { id: where } as WhereOptions<Lead>;
    } else if (isFindKeyValue<Lead>(where)) {
      whereClause = {
        [where.key ?? 'id']: where.value,
      } as WhereOptions<Lead>;
    } else {
      whereClause = where;
    }

    return this.leadModel.findOne({
      where: whereClause,
      ...options,
    });
  }

  public async findOrFail(
    where: FindKeyValue<Lead> | WhereOptions<Lead> | string,
    options?: Omit<FindOptions<Lead>, 'where'>,
  ): Promise<Lead> {
    // Intenta obtener el modelo y lanza una excepción personalizada si no existe
    const model = await this.findOne(where, options);
    if (!model) {
      const identifier =
        typeof where === 'string'
          ? where
          : isFindKeyValue<Lead>(where)
            ? String(where.value)
            : JSON.stringify(where);
      throw new ModelNotFoundException('Lead', identifier);
    }
    return model;
  }

  public async create(
    attributes: Omit<
      CreationAttributes<Lead>,
      'id' | 'created_at' | 'updated_at' | 'deleted_at'
    >,
  ): Promise<Lead> {
    const creationAttributes = {
      first_name: attributes.first_name,
      last_name: attributes.last_name,
      email: attributes.email,
      phone: attributes.phone,
      source: attributes.source,
      external_id: attributes.external_id,
      summary: attributes.summary,
      next_action: attributes.next_action,
    };
    // Crea el registro en la base de datos aplicando solo los atributos permitidos
    return this.leadModel.create(
      creationAttributes as unknown as CreationAttributes<Lead>,
    );
  }

  public async update(
    id: string,
    attributes: Partial<
      Omit<
        CreationAttributes<Lead>,
        'id' | 'created_at' | 'updated_at' | 'deleted_at'
      >
    >,
  ): Promise<Lead> {
    const model = await this.findOrFail(id);
    await model.update(attributes as Record<string, unknown>);
    return model;
  }
}

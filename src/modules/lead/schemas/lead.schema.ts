import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Table,
  Column,
  Model,
  DataType,
  Unique,
  Index,
  PrimaryKey,
  Default,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { randomUUID } from 'crypto';
import { LeadSource } from '@/modules/lead/enums/lead-source.enum';

export interface LeadAttributes {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  source?: LeadSource | undefined;
  external_id?: string;
  summary?: string;
  next_action?: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
}

@Table({
  tableName: 'leads',
  timestamps: true,
  underscored: true,
  paranoid: true,
})
export class Lead extends Model<LeadAttributes> implements LeadAttributes {
  // Modelo Sequelize que representa la tabla `leads`.
  // Las propiedades están anotadas para Swagger y para Sequelize.
  @ApiProperty({
    description: 'The entity id',
    example: 'ac2111a5-e192-47ec-9bc2-c8242a870487',
  })
  @PrimaryKey
  @Default(() => randomUUID())
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare public id: string;

  @ApiProperty({
    description: 'The lead first name',
    example: 'John',
  })
  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'first_name',
  })
  declare public first_name: string;

  @ApiProperty({
    description: 'The lead last name',
    example: 'Doe',
  })
  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'last_name',
  })
  declare public last_name: string;

  @ApiProperty({
    description: 'The lead email address',
    example: 'john.doe@example.com',
  })
  @Unique
  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare public email: string;

  @ApiPropertyOptional({
    description: 'The lead phone number',
    example: '+1234567890',
  })
  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare public phone?: string;

  @ApiProperty({
    description: 'The lead source',
    enum: LeadSource,
    example: LeadSource.MANUAL,
  })
  @Column({
    type: DataType.ENUM(...Object.values(LeadSource)),
    allowNull: false,
    defaultValue: LeadSource.MANUAL,
  })
  declare public source: LeadSource;

  @ApiPropertyOptional({
    description: 'External system identifier',
    example: 'ext_12345',
  })
  @Column({
    type: DataType.STRING,
    allowNull: true,
    field: 'external_id',
  })
  declare public external_id?: string;

  @ApiPropertyOptional({
    description: 'Lead summary or notes',
    example: 'Interested in product X',
  })
  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare public summary?: string;

  @ApiPropertyOptional({
    description: 'Next action to take with the lead',
    example: 'Follow up next week',
  })
  @Column({
    type: DataType.STRING,
    allowNull: true,
    field: 'next_action',
  })
  declare public next_action?: string;

  @ApiProperty({
    description: 'The date where the entity was created',
    example: '2024-03-01T03:34:39.424Z',
  })
  @CreatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: 'created_at',
  })
  declare public created_at: Date;

  @ApiProperty({
    description: 'The date where the entity was updated',
    example: '2024-03-01T03:34:39.424Z',
  })
  @UpdatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: 'updated_at',
  })
  declare public updated_at: Date;

  @ApiPropertyOptional({
    description: 'The date where the entity was deleted',
    example: '2024-03-01T03:34:39.424Z',
  })
  @DeletedAt
  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'deleted_at',
  })
  declare public deleted_at?: Date | null;
}

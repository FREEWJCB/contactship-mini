import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsEmail,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { CreationAttributes } from 'sequelize';

export class LeadCreateDto {
  // DTO usado para validar y documentar la creación de un Lead
  // Los decoradores de class-validator garantizan datos válidos antes de llegar al repositorio
  @ApiProperty({
    description: 'The lead first name',
    example: 'John',
    maxLength: 255,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  public first_name!: string;

  @ApiProperty({
    description: 'The lead last name',
    example: 'Doe',
    maxLength: 255,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  public last_name!: string;

  @ApiProperty({
    description: 'The lead email address (must be unique)',
    example: 'john.doe@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  public email!: string;

  @ApiPropertyOptional({
    description: 'The lead phone number',
    example: '+1234567890',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  public phone?: string;

  @ApiPropertyOptional({
    description: 'External system identifier',
    example: 'ext_12345',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  public external_id?: string;

  @ApiPropertyOptional({
    description: 'Lead summary or notes',
    example: 'Interested in product X',
  })
  @IsOptional()
  @IsString()
  public summary?: string;

  @ApiPropertyOptional({
    description: 'Next action to take with the lead',
    example: 'Follow up next week',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  public next_action?: string;

  public toPartial(): Omit<
    CreationAttributes<Lead>,
    'id' | 'created_at' | 'updated_at' | 'deleted_at'
  > {
    // Convierte la instancia DTO a un objeto compatible con Sequelize CreationAttributes
    return {
      first_name: this.first_name,
      last_name: this.last_name,
      email: this.email,
      phone: this.phone,
      external_id: this.external_id,
      summary: this.summary,
      next_action: this.next_action,
    };
  }
}

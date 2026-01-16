import {
  Controller,
  Post,
  Body,
  HttpStatus,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiCreatedResponse,
  ApiTags,
  ApiHeader,
  ApiSecurity,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { LeadCreateDto } from '@/modules/lead/dtos/lead.create.dto';
import { Lead } from '@/modules/lead/schemas/lead.schema';
import { LeadService } from '@/modules/lead/services/lead.service';
import { ApiKeyGuard } from '@/modules/auth/guards/api-key.guard';

@ApiTags('leads')
@ApiSecurity('api-key')
@ApiHeader({
  name: 'x-api-key',
  description: 'API Key for authentication',
  required: true,
})
@Controller()
@UseGuards(ApiKeyGuard)
export class CreateLeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post('create-lead')
  @ApiOperation({ summary: 'Create a new lead' })
  @ApiCreatedResponse({
    description: 'Lead successfully created',
    type: Lead,
  })
  public async create(
    @Body() body: LeadCreateDto,
    @Res() response: Response,
  ): Promise<Response> {
    // Crea un nuevo lead validando el DTO y devolviendo el recurso creado
    const lead = await this.leadService.create(body);
    return response.status(HttpStatus.CREATED).json(lead);
  }
}

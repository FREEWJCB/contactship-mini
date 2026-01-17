import {
  Controller,
  Post,
  HttpStatus,
  Res,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiTags,
  ApiHeader,
  ApiSecurity,
} from '@nestjs/swagger';
import type { Response } from 'express';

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
@Controller('/leads')
@UseGuards(ApiKeyGuard)
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Get()
  @ApiOperation({ summary: 'Get all leads' })
  @ApiOkResponse({
    description: 'List of leads',
    type: [Lead],
  })
  // Obtiene todos los leads (lista completa)
  public async findAll(@Res() response: Response): Promise<Response> {
    const leads = await this.leadService.findAll();
    return response.status(HttpStatus.OK).json(leads);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a lead by ID' })
  @ApiParam({
    name: 'id',
    description: 'Lead UUID',
    example: 'ac2111a5-e192-47ec-9bc2-c8242a870487',
  })
  @ApiOkResponse({
    description: 'Lead found',
    type: Lead,
  })
  @ApiNotFoundResponse({
    description: 'Lead not found',
  })
  public async findOne(
    @Param('id') id: string,
    @Res() response: Response,
  ): Promise<Response> {
    // Lee un lead por ID (usa cache cuando está disponible)
    const lead = await this.leadService.read(id);
    return response.status(HttpStatus.OK).json(lead);
  }

  @Post(':id/summarize')
  @ApiOperation({
    summary: 'Generate summary and next action for a lead using IA',
  })
  @ApiParam({
    name: 'id',
    description: 'Lead UUID',
    example: 'ac2111a5-e192-47ec-9bc2-c8242a870487',
  })
  @ApiOkResponse({
    description: 'Summarize job queued successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Summarize job queued successfully',
        },
        leadId: {
          type: 'string',
          example: 'ac2111a5-e192-47ec-9bc2-c8242a870487',
        },
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Lead not found',
  })
  public async summarize(
    @Param('id') id: string,
    @Res() response: Response,
  ): Promise<Response> {
    // Asegura que el lead exista y encola un job para generar resumen con IA
    await this.leadService.read(id);
    await this.leadService.queueSummarize(id);
    return response.status(HttpStatus.OK).json({
      message: 'Summarize job queued successfully',
      leadId: id,
    });
  }
}

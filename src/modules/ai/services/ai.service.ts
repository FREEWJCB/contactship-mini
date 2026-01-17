import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { Lead } from '@/modules/lead/schemas/lead.schema';

export interface SummarizeResponse {
  summary: string;
  next_action: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openai: OpenAI | null;

  constructor(private readonly configService: ConfigService) {
    // Inicializa el cliente OpenAI solo si la API Key está presente
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({
        apiKey: apiKey,
      });
    } else {
      this.openai = null;
      this.logger.warn(
        'OpenAI API key not configured. IA features will be disabled.',
      );
    }
  }

  async generateLeadSummary(lead: Lead): Promise<SummarizeResponse> {
    // Genera (o simula) un resumen y próxima acción para un lead.
    // Si OpenAI no está configurado, devuelve un mock para desarrollo.
    if (!this.openai) {
      this.logger.warn(
        'OpenAI not configured — returning mock summary for development',
      );
      return {
        summary: `Mock summary for ${lead.first_name} ${lead.last_name}`,
        next_action: 'Follow up with email in 3 days',
      };
    }

    try {
      const prompt = this.buildPrompt(lead);

      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful assistant that generates lead summaries and next actions. Always respond with valid JSON format: {"summary": "string", "next_action": "string"}',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const parsed = JSON.parse(content) as SummarizeResponse;

      if (!parsed.summary || !parsed.next_action) {
        throw new Error('Invalid response format from OpenAI');
      }

      return {
        summary: parsed.summary,
        next_action: parsed.next_action,
      };
    } catch (error: unknown) {
      // Detect OpenAI 'unsupported_country_region_territory' error and
      // fallback to the local mock instead of propagating or printing stack traces.
      const maybeCode = this.getErrorCode(error);
      if (maybeCode === 'unsupported_country_region_territory') {
        this.logger.warn(
          'OpenAI request forbidden for your country/region — using mock summary',
        );
        return {
          summary: `Mock summary for ${lead.first_name} ${lead.last_name}`,
          next_action: 'Follow up with email in 3 days',
        };
      }

      this.logger.error(
        'Error generating lead summary: ' + this.stringifyError(error),
      );
      throw error;
    }
  }

  private getErrorCode(e: unknown): string | undefined {
    if (typeof e !== 'object' || e === null) return undefined;
    const rec = e as Record<string, unknown>;
    const inner = rec.error as Record<string, unknown> | undefined;
    if (inner && typeof inner.code === 'string') return inner.code;
    if (typeof rec.code === 'string') return rec.code;
    return undefined;
  }

  private stringifyError(e: unknown): string {
    try {
      if (typeof e === 'string') return e;
      return JSON.stringify(e);
    } catch {
      return String(e);
    }
  }

  private buildPrompt(lead: Lead): string {
    // Construye el prompt que se envía a OpenAI a partir de los datos del lead
    const parts: string[] = [
      `Generate a professional summary and next action for the following lead:`,
      `Name: ${lead.first_name} ${lead.last_name}`,
      `Email: ${lead.email}`,
    ];

    if (lead.phone) {
      parts.push(`Phone: ${lead.phone}`);
    }

    parts.push(`Source: ${lead.source}`);

    if (lead.summary) {
      parts.push(`Existing summary: ${lead.summary}`);
    }

    if (lead.next_action) {
      parts.push(`Existing next action: ${lead.next_action}`);
    }

    parts.push(
      `\nPlease provide a JSON response with "summary" (a brief professional summary) and "next_action" (a specific actionable next step).`,
    );

    return parts.join('\n');
  }
}

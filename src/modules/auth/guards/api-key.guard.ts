import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '@/modules/auth/decorators/public.decorator';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(ApiKeyGuard.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    // Guard global que valida la presencia y validez de la API Key
    // Permite marcar handlers como públicos con el decorador `@Public()`
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = this.extractApiKey(request);

    if (!apiKey) {
      this.logger.warn('API Key not provided');
      throw new UnauthorizedException('API Key is required');
    }

    const validApiKey = this.configService.get<string>('API_KEY');

    if (!validApiKey) {
      this.logger.error('API_KEY not configured in environment variables');
      throw new UnauthorizedException('API Key validation is not configured');
    }

    if (apiKey !== validApiKey) {
      this.logger.warn('Invalid API Key attempted');
      throw new UnauthorizedException('Invalid API Key');
    }

    return true;
  }

  private extractApiKey(request: Request): string | undefined {
    const apiKeyFromHeader =
      request.headers['x-api-key'] || request.headers['api-key'];

    if (typeof apiKeyFromHeader === 'string') {
      return apiKeyFromHeader;
    }

    if (Array.isArray(apiKeyFromHeader) && apiKeyFromHeader.length > 0) {
      return apiKeyFromHeader[0];
    }

    return undefined;
  }
}

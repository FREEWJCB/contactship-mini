import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AbstractHttpAdapter } from '@nestjs/core/adapters/http-adapter';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapter: AbstractHttpAdapter) {}
  private readonly logger = new Logger(AllExceptionsFilter.name);
  // Filtro global para capturar cualquier excepción no manejada
  // y devolver una respuesta HTTP 500 genérica al cliente.
  catch(exception: unknown, host: ArgumentsHost): void {
    this.logger.error('[AllExceptionsFilter]', exception);
    const context = host.switchToHttp();

    this.httpAdapter.reply(
      context.getResponse(),
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Server error',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

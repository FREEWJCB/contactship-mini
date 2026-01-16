import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  // Filtra excepciones HTTP (lanzadas con `throw new HttpException(...)`)
  // y devuelve el payload original al cliente con el status correspondiente.
  public catch(exception: HttpException, host: ArgumentsHost): Response {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    return response.status(exception.getStatus()).json(exception.getResponse());
  }
}

import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AllExceptionsFilter } from '@/filters/global.filter';
import { HttpExceptionFilter } from '@/filters/http.exception.filter';
import { AppModule } from '@/app.module';

export async function getApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(), {
    logger: ['error', 'warn', 'log'],
  });
  // Configura y devuelve la aplicación NestJS lista para usarse
  return configureApp(app);
}

export function configureApp(app: INestApplication): INestApplication {
  // Aplica pipes y filtros globales que se usan en toda la aplicación
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
        exposeUnsetFields: false,
      },
    }),
  );
  const { httpAdapter } = app.get(HttpAdapterHost);
  // Filtros globales: manejo centralizado de excepciones y formateo de errores
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  app.useGlobalFilters(new HttpExceptionFilter());
  return app;
}

async function bootstrap(): Promise<void> {
  const app = await getApp();
  const config = new DocumentBuilder()
    .setTitle('Contactship Mini API')
    .setDescription('Microservice to handle lead operations')
    .setVersion('1.0')
    .addTag('leads')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-api-key',
        in: 'header',
        description: 'API Key for authentication',
      },
      'api-key',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);

  const port = process.env['OFFLINE_PORT']
    ? Number(process.env['OFFLINE_PORT'])
    : 3000;

  await app.listen(port);
}

void bootstrap();

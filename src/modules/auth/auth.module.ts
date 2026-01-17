import { Module } from '@nestjs/common';
import { ApiKeyGuard } from '@/modules/auth/guards/api-key.guard';

@Module({
  providers: [ApiKeyGuard],
  exports: [ApiKeyGuard],
})
/**
 * Módulo de autenticación.
 * Provee el guard global `ApiKeyGuard` y lo exporta para uso en la app.
 */
export class AuthModule {}

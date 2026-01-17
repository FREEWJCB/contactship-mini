import { Injectable, Inject, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    try {
      // Intenta obtener el valor desde el cache
      const value = await this.cacheManager.get<T>(key);
      this.logger.log(
        `Cache GET: ${key} => ${value !== undefined ? 'HIT' : 'MISS'}`,
      );
      return value;
    } catch (error) {
      // Si falla el cache, no propagamos la excepción: devolvemos undefined
      this.logger.error(`Error getting cache key "${key}":`, error);
      return undefined;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      // Guarda un valor en cache con TTL opcional (segundos)
      await this.cacheManager.set(key, value, ttl);
      this.logger.log(`Cache SET: ${key} (ttl=${ttl ?? 'default'})`);
      const saved = await this.cacheManager.get<T>(key);
      const isStored = saved !== undefined;
      this.logger.log(
        `Cache SET verify: ${key} => ${isStored ? 'STORED' : 'FAILED'}`,
      );

      return isStored;
    } catch (error) {
      // En caso de error al setear cache, registramos y devolvemos false
      this.logger.error(`Error setting cache key "${key}":`, error);
      return false;
    }
  }

  async del(key: string): Promise<void> {
    try {
      // Elimina una clave del cache
      await this.cacheManager.del(key);
      this.logger.log(`Cache DEL: ${key}`);
    } catch (error) {
      this.logger.error(`Error deleting cache key "${key}":`, error);
    }
  }

  async reset(): Promise<void> {
    try {
      // Limpia todo el cache
      await this.cacheManager.clear();
      this.logger.log('Cache RESET: All keys cleared');
    } catch (error) {
      this.logger.error('Error resetting cache:', error);
    }
  }

  generateKey(prefix: string, identifier: string): string {
    return `${prefix}:${identifier}`;
  }

  async wrap<T>(key: string, fn: () => Promise<T>, ttl?: number): Promise<T> {
    try {
      // Ejecuta la función si no existe el valor en cache y almacena el resultado
      return await this.cacheManager.wrap<T>(key, fn, ttl);
    } catch (error) {
      // Si el mecanismo de wrap falla, ejecutamos la función directamente
      this.logger.error(`Error wrapping cache key "${key}":`, error);
      return await fn();
    }
  }
}

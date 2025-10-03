import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    CacheModule.register({
      ttl: 300, // 5 minutos de caché por defecto
      max: 100, // Máximo 100 elementos en caché
      isGlobal: true, // Disponible globalmente
    }),
  ],
})
export class AppCacheModule {}

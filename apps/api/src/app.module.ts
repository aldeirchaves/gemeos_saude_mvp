import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { MODULOS_DE_NEGOCIO } from './modules/modules';

@Module({
  imports: [...MODULOS_DE_NEGOCIO],
  controllers: [HealthController],
})
export class AppModule {}

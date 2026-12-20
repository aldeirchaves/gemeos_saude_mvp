import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { FiltroExcecoesSeguro } from './comum/filtro-excecoes';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new FiltroExcecoesSeguro());
  app.enableShutdownHooks();
  await app.listen(Number(process.env.API_PORT ?? 3000), '0.0.0.0');
}
bootstrap();

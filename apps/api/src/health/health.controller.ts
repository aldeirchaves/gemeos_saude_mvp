import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';

// Healthcheck sem dado de pessoa: só informa se a api e o banco respondem.
// Mensagens de erro nunca incluem detalhes de conexão nem dados.
@Controller('health')
export class HealthController {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 2,
    connectionTimeoutMillis: 2000,
  });

  @Get()
  vivo() {
    return { status: 'ok' };
  }

  @Get('db')
  async banco() {
    try {
      await this.pool.query('SELECT 1');
      return { status: 'ok', db: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'erro', db: 'indisponivel' });
    }
  }
}

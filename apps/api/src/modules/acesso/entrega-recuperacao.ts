import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

@Injectable()
export class EntregaRecuperacao {
  verificarDisponibilidade() {
    if (process.env.NODE_ENV !== 'development' || process.env.AUTH_RECUPERACAO_LOCAL !== 'true') {
      throw new ServiceUnavailableException('Recuperação indisponível neste ambiente.');
    }
  }
  async enviar(email: string, codigo: string) {
    this.verificarDisponibilidade();
    // Caixa de saída exclusivamente local. Não envia e-mail, não imprime o código.
    const pasta = join(process.cwd(), '.dev-mail');
    await mkdir(pasta, { recursive: true, mode: 0o700 });
    await writeFile(join(pasta, `${randomUUID()}.json`), JSON.stringify({
      para: email, codigo, expiraEm: new Date(Date.now() + 15 * 60_000).toISOString(),
    }, null, 2), { mode: 0o600, flag: 'wx' });
  }
}

import { describe, expect, it } from 'vitest';
import { HealthController } from '../src/health/health.controller';

describe('HealthController', () => {
  it('informa que a api está viva sem expor dados', () => {
    expect(new HealthController().vivo()).toEqual({ status: 'ok' });
  });
});

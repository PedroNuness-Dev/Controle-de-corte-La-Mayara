import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { CorteService } from '../corte/corte-service';
import { DivergenciaService } from './divergencia-service';

describe('DivergenciaService', () => {
  const malha = corteDeTeste({ id: 1, loteFormatado: '201/2026', quantidadeTotal: 380 });
  const ribana = corteDeTeste({ id: 2, loteFormatado: '201/2026', quantidadeTotal: 370 });
  const buscarComQuantidadesDiferentes = vi.fn();
  let service: DivergenciaService;

  beforeEach(() => {
    buscarComQuantidadesDiferentes.mockReset().mockReturnValue(of([malha, ribana]));
    TestBed.configureTestingModule({
      providers: [{ provide: CorteService, useValue: { buscarComQuantidadesDiferentes } }],
    });
    service = TestBed.inject(DivergenciaService);
    service.atualizar();
  });

  it('junta os cortes de cada lote', () => {
    expect([...service.porLote()]).toEqual([['201/2026', [malha, ribana]]]);
  });

  it('atinge só os cortes ativos desses lotes', () => {
    expect(service.atinge(malha)).toBe(true);
    expect(service.atinge(corteDeTeste({ loteFormatado: '202/2026' }))).toBe(false);
    expect(service.atinge({ ...malha, corteStatus: 'CANCELADO' })).toBe(false);
  });

  it('deixa de avisar quando a quantidade é corrigida', () => {
    buscarComQuantidadesDiferentes.mockReturnValue(of([]));
    service.atualizar();

    expect(service.atinge(malha)).toBe(false);
  });

  it('mantém o que já sabia se a consulta falhar', () => {
    buscarComQuantidadesDiferentes.mockReturnValue(throwError(() => new Error('sem rede')));
    service.atualizar();

    expect(service.atinge(malha)).toBe(true);
  });
});

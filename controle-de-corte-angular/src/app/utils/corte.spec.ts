import { corteDeTeste } from '../testes/corte-de-teste';
import { ehDeOutroMes, paraAtualizacao, rotuloOutroMes } from './corte';

describe('utilitários de corte', () => {
  const hoje = new Date(2027, 0, 15);

  it('identifica o mês anterior na virada do ano', () => {
    const corte = corteDeTeste({ dataDeRegistro: '31/12/2026' });

    expect(ehDeOutroMes(corte, hoje)).toBe(true);
    expect(rotuloOutroMes(corte, hoje)).toBe('Mês anterior: dezembro');
  });

  it('mostra mês e ano em cortes mais antigos', () => {
    const corte = corteDeTeste({ dataDeRegistro: '01/10/2026' });

    expect(rotuloOutroMes(corte, hoje)).toBe('De outubro de 2026');
  });

  it('envia as datas em ISO para a API', () => {
    const corte = corteDeTeste({ dataDeCorte: '05/12/2026' });

    expect(paraAtualizacao(corte).dataDeCorte).toBe('2026-12-05');
  });
});

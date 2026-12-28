import { FormControl } from '@angular/forms';
import { loteValido, quantidadeValida } from './corte-validators';

describe('validadores de corte', () => {
  it.each(['', '  ', '12', '12/A', '12-2026'])('recusa o lote "%s"', (lote) => {
    expect(loteValido(new FormControl(lote))).not.toBeNull();
  });

  it('aceita lote com números e barra', () => {
    expect(loteValido(new FormControl('12/2026'))).toBeNull();
  });

  it.each([null, 0, -5, 1.5])('recusa a quantidade %s', (quantidade) => {
    expect(quantidadeValida(new FormControl(quantidade))).not.toBeNull();
  });
});

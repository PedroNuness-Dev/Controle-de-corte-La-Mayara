import { passaDeMeses } from './data';

describe('passaDeMeses', () => {
  it('aceita três meses exatos', () => {
    expect(passaDeMeses('2026-10-01', '2026-12-31', 3)).toBe(false);
  });

  it('percebe um dia a mais, inclusive na virada do ano', () => {
    expect(passaDeMeses('2026-10-01', '2027-01-01', 3)).toBe(true);
  });
});

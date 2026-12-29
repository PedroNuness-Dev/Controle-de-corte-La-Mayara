import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { FilaService } from '../../services/fila/fila-service';
import { contemTexto } from '../../utils/texto';

const OUTRO = 'outro';
const MAXIMO_DE_LOTES = 5;

@Component({
  selector: 'app-escolha-lote-component',
  imports: [FormsModule],
  templateUrl: './escolha-lote-component.html',
  styleUrl: './escolha-lote-component.scss',
})
export class EscolhaLoteComponent {
  readonly item = input.required<ItemDaFila>();
  readonly salvando = input(false);
  readonly confirmar = output<string | null>();
  readonly fechar = output<void>();

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  private readonly recentes = toSignal(
    inject(FilaService)
      .buscarLotesRecentes()
      .pipe(catchError(() => of([]))),
  );

  protected readonly outro = OUTRO;
  protected readonly outroLote = signal('');
  protected readonly carregando = computed(() => !this.recentes());
  protected readonly cadastrando = computed(() => this.item().status === 'NA_FILA');

  protected readonly lotes = computed(() =>
    (this.recentes() ?? [])
      .map((lote) => ({ ...lote, combina: contemTexto(lote.cortes, this.item().nomeModelo) }))
      .sort((a, b) => Number(b.combina) - Number(a.combina))
      .slice(0, MAXIMO_DE_LOTES),
  );

  protected readonly escolhido = linkedSignal(() => {
    const [primeiro] = this.lotes();
    return primeiro?.combina ? primeiro.loteFormatado : '';
  });
  protected readonly lote = computed(() =>
    this.escolhido() === OUTRO ? this.outroLote().trim() : this.escolhido(),
  );

  constructor() {
    afterRenderEffect(() => {
      const dialogo = this.dialogo().nativeElement;
      if (!dialogo.open) dialogo.showModal?.();
    });
  }

  protected enviar(): void {
    if (this.lote()) this.confirmar.emit(this.lote());
  }

  protected fecharAoClicarFora(evento: MouseEvent): void {
    if (evento.target === this.dialogo().nativeElement) this.fechar.emit();
  }
}

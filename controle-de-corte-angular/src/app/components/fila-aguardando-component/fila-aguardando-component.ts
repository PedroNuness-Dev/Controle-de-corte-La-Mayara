import {
  CdkDrag,
  CdkDragDrop,
  CdkDragPlaceholder,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import {
  Component,
  computed,
  inject,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { finalize, Observable, tap } from 'rxjs';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { DadosDoItem, ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { semAvisoDeErro } from '../../interceptors/erro-interceptor';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { FilaService } from '../../services/fila/fila-service';
import { sincronizar } from '../../utils/sincronizacao';
import { contemTexto } from '../../utils/texto';
import { CadastroDaFilaComponent } from '../cadastro-da-fila-component/cadastro-da-fila-component';
import { CampoBuscaComponent } from '../campo-busca-component/campo-busca-component';
import { EscolhaLoteComponent } from '../escolha-lote-component/escolha-lote-component';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { FiltroComponent, OpcaoDeFiltro } from '../filtro-component/filtro-component';
import { AcaoDaFila, ItemFilaComponent } from '../item-fila-component/item-fila-component';
import { ItemFormularioComponent } from '../item-formulario-component/item-formulario-component';
import { SemConexaoComponent } from '../sem-conexao-component/sem-conexao-component';

type Filtro = 'todos' | 'prioridade';

interface LinhaAberta {
  id: number;
  modo: 'editar' | 'cadastrar';
}

@Component({
  selector: 'app-fila-aguardando-component',
  imports: [
    CdkDrag,
    CdkDragPlaceholder,
    CdkDropList,
    CadastroDaFilaComponent,
    CampoBuscaComponent,
    EscolhaLoteComponent,
    EstadoListaComponent,
    FiltroComponent,
    ItemFilaComponent,
    ItemFormularioComponent,
    SemConexaoComponent,
  ],
  templateUrl: './fila-aguardando-component.html',
  styleUrl: './fila-aguardando-component.scss',
})
export class FilaAguardandoComponent {
  private readonly filaService = inject(FilaService);
  private readonly avisoService = inject(AvisoService);
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly formularioNovo = viewChild<ItemFormularioComponent>('formularioNovo');
  private readonly linhas = viewChildren(ItemFilaComponent);

  readonly cadastrado = output<void>();

  readonly fila = signal<ItemDaFila[]>([]);
  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);
  protected readonly salvando = signal(false);
  protected readonly arrastando = signal(false);
  protected readonly adicionando = signal(false);
  protected readonly aberta = signal<LinhaAberta | null>(null);
  protected readonly jaCadastrado = signal<ItemDaFila | null>(null);

  protected readonly termo = signal('');
  protected readonly filtro = signal<Filtro>('todos');
  protected readonly filtrando = computed(
    () => this.termo().trim() !== '' || this.filtro() !== 'todos',
  );
  protected readonly filtros = computed<OpcaoDeFiltro<Filtro>[]>(() => [
    { valor: 'todos', rotulo: 'Todos', quantidade: this.fila().length },
    {
      valor: 'prioridade',
      rotulo: 'Prioridade',
      quantidade: this.fila().filter(({ prioridade }) => prioridade).length,
    },
  ]);

  protected readonly itens = computed(() =>
    this.fila()
      .map((item, indice) => ({ item, posicao: indice + 1 }))
      .filter(
        ({ item }) =>
          (this.filtro() === 'todos' || item.prioridade) &&
          contemTexto([item.nomeModelo, item.observacao ?? ''], this.termo()),
      ),
  );
  protected readonly mensagemVazia = computed(() =>
    this.filtrando()
      ? 'Nenhum modelo corresponde aos filtros.'
      : 'A fila está vazia. Adicione o primeiro modelo.',
  );

  private readonly emUso = computed(
    () =>
      this.carregando() ||
      this.salvando() ||
      this.arrastando() ||
      this.aberta() !== null ||
      this.jaCadastrado() !== null ||
      this.linhas().some((linha) => linha.menuAberto()),
  );
  protected readonly sincronizacao = sincronizar({
    buscar: () => this.filaService.buscarFila(semAvisoDeErro()),
    receber: (fila) => this.receber(fila),
    pausada: this.emUso,
  });

  constructor() {
    this.recarregar();
  }

  recarregar(): void {
    this.falhou.set(false);
    this.carregando.set(true);
    this.filaService
      .buscarFila()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (fila) => this.receber(fila),
        error: () => this.falhou.set(true),
      });
  }

  protected soltar({ previousIndex, currentIndex }: CdkDragDrop<unknown>): void {
    if (previousIndex !== currentIndex) this.mover(previousIndex, currentIndex);
  }

  protected limparFiltros(): void {
    this.termo.set('');
    this.filtro.set('todos');
  }

  protected adicionar(dados: DadosDoItem): void {
    this.executar(this.filaService.adicionar(dados), `${dados.nomeModelo} entrou na fila.`, () =>
      this.formularioNovo()?.limpar(),
    );
  }

  protected editar(item: ItemDaFila, dados: DadosDoItem): void {
    this.executar(this.filaService.atualizar(item.id, dados), 'Modelo salvo.', () =>
      this.aberta.set(null),
    );
  }

  protected cadastrarCortes(item: ItemDaFila, cortes: NovosCortes): void {
    const total = cortes.cortes.length;

    this.executar(
      this.filaService.cadastrarCortes(item.id, cortes),
      ({ loteFormatado }) =>
        `${total === 1 ? '1 corte cadastrado' : `${total} cortes cadastrados`} no lote ${loteFormatado}.`,
      () => {
        this.aberta.set(null);
        this.cadastrado.emit();
      },
    );
  }

  protected marcarCadastrado(item: ItemDaFila, lote: string | null): void {
    this.executar(
      this.filaService.cadastrar(item.id, lote),
      `${item.nomeModelo} foi para Em corte.`,
      () => {
        this.jaCadastrado.set(null);
        this.cadastrado.emit();
      },
    );
  }

  protected agir(item: ItemDaFila, acao: AcaoDaFila): void {
    const indice = this.fila().findIndex(({ id }) => id === item.id);

    if (acao === 'prioridade') this.mudarPrioridade(item);
    if (acao === 'cadastrar' || acao === 'editar') this.aberta.set({ id: item.id, modo: acao });
    if (acao === 'ja-cadastrado') this.jaCadastrado.set(item);
    if (acao === 'topo') this.mover(indice, 0);
    if (acao === 'subir') this.mover(indice, indice - 1);
    if (acao === 'descer') this.mover(indice, indice + 1);
    if (acao === 'excluir') this.excluir(item);
  }

  private mudarPrioridade({ id, nomeModelo, prioridade }: ItemDaFila): void {
    this.executar(
      this.filaService.mudarPrioridade(id, !prioridade),
      prioridade
        ? `${nomeModelo} não é mais prioridade.`
        : `${nomeModelo} virou prioridade e foi para o topo.`,
    );
  }

  private mover(de: number, para: number): void {
    if (this.salvando()) return;

    const anterior = this.fila();
    const fila = [...anterior];
    moveItemInArray(fila, de, para);

    this.fila.set(fila);
    this.executar(
      this.filaService
        .ordenar(fila.map(({ id }) => id))
        .pipe(tap({ error: () => this.fila.set(anterior) })),
    );
  }

  private receber(fila: ItemDaFila[]): void {
    this.falhou.set(false);
    this.fila.set(fila);
    if (!fila.some(({ id }) => id === this.aberta()?.id)) this.aberta.set(null);
  }

  private async excluir(item: ItemDaFila): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: 'Excluir este modelo?',
      mensagem: `${item.nomeModelo}, com ${item.quantidade} peças, sai da fila de vez.`,
      acao: 'Excluir modelo',
    });

    if (confirmado) this.executar(this.filaService.excluir(item.id), 'Modelo excluído da fila.');
  }

  private executar<T>(
    operacao: Observable<T>,
    aviso?: string | ((resposta: T) => string),
    aoConcluir?: () => void,
  ): void {
    if (this.salvando()) return;

    this.salvando.set(true);
    this.sincronizacao.descartarBusca();
    operacao
      .pipe(
        finalize(() => {
          this.salvando.set(false);
          this.recarregar();
        }),
      )
      .subscribe({
        next: (resposta) => {
          aoConcluir?.();
          if (aviso) {
            this.avisoService.sucesso(typeof aviso === 'string' ? aviso : aviso(resposta));
          }
        },
        error: () => undefined,
      });
  }
}

import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, Subscription } from 'rxjs';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { semAvisoDeErro } from '../../interceptors/erro-interceptor';
import { FilaService } from '../../services/fila/fila-service';
import { paraIso } from '../../utils/data';
import { sincronizar } from '../../utils/sincronizacao';
import { contemTexto } from '../../utils/texto';
import { CampoBuscaComponent } from '../campo-busca-component/campo-busca-component';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { PedidosCadastradosComponent } from '../pedidos-cadastrados-component/pedidos-cadastrados-component';
import { SemConexaoComponent } from '../sem-conexao-component/sem-conexao-component';

const DIAS_INICIAIS = 30;

function diasAtras(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() - dias);
  return paraIso(data);
}

@Component({
  selector: 'app-fila-concluidos-component',
  imports: [
    FormsModule,
    CampoBuscaComponent,
    EstadoListaComponent,
    PedidosCadastradosComponent,
    SemConexaoComponent,
  ],
  templateUrl: './fila-concluidos-component.html',
  styleUrl: './fila-concluidos-component.scss',
})
export class FilaConcluidosComponent {
  private readonly filaService = inject(FilaService);
  private readonly pedidos = viewChild(PedidosCadastradosComponent);
  private buscaEmAndamento?: Subscription;

  protected readonly dataInicial = signal(diasAtras(DIAS_INICIAIS));
  protected readonly dataFinal = signal(diasAtras(0));
  protected readonly erroDoPeriodo = computed(() => {
    if (!this.dataInicial() || !this.dataFinal()) return 'Escolha as duas datas';
    return this.dataInicial() > this.dataFinal()
      ? 'A data inicial deve ser antes da data final'
      : '';
  });

  private readonly concluidos = signal<ItemDaFila[]>([]);
  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);

  protected readonly termo = signal('');
  protected readonly temConcluidos = computed(() => this.concluidos().length > 0);
  protected readonly itens = computed(() =>
    this.concluidos().filter(({ nomeModelo, loteFormatado }) =>
      contemTexto([nomeModelo, loteFormatado ?? ''], this.termo()),
    ),
  );
  protected readonly mensagemVazia = computed(() =>
    this.temConcluidos()
      ? 'Nenhum modelo corresponde à busca.'
      : 'Nenhum modelo concluído neste período.',
  );

  protected readonly sincronizacao = sincronizar({
    buscar: () =>
      this.filaService.buscarConcluidos(this.dataInicial(), this.dataFinal(), semAvisoDeErro()),
    receber: (itens) => this.receber(itens),
    pausada: () =>
      this.carregando() || this.erroDoPeriodo() !== '' || (this.pedidos()?.emUso() ?? false),
  });

  constructor() {
    this.recarregar();
  }

  protected recarregar(): void {
    if (this.erroDoPeriodo()) return;

    this.falhou.set(false);
    this.carregando.set(true);
    this.buscaEmAndamento?.unsubscribe();
    this.sincronizacao.descartarBusca();
    this.buscaEmAndamento = this.filaService
      .buscarConcluidos(this.dataInicial(), this.dataFinal())
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (itens) => this.receber(itens),
        error: () => this.falhou.set(true),
      });
  }

  private receber(itens: ItemDaFila[]): void {
    this.falhou.set(false);
    this.concluidos.set(itens);
  }
}

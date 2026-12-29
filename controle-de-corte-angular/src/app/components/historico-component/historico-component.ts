import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, Subscription } from 'rxjs';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { StatusCorte } from '../../interfaces/corte/StatusCorte';
import { CorteService } from '../../services/corte/corte-service';
import { DivergenciaService } from '../../services/divergencia/divergencia-service';
import { mesDe, mesDoInput, mesParaInput, nomeDoMes } from '../../utils/data';
import { contemTexto } from '../../utils/texto';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';
import { CampoBuscaComponent } from '../campo-busca-component/campo-busca-component';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { FiltroComponent } from '../filtro-component/filtro-component';
import { ListaCortesComponent } from '../lista-cortes-component/lista-cortes-component';

type FiltroStatus = 'TODOS' | StatusCorte;

const FILTROS: { valor: FiltroStatus; rotulo: string }[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'PENDENTE', rotulo: 'Pendentes' },
  { valor: 'ENFESTADO', rotulo: 'Enfestados' },
  { valor: 'CORTADO', rotulo: 'Cortados' },
  { valor: 'CANCELADO', rotulo: 'Cancelados' },
];

const filtrarPorStatus = (cortes: CorteResponse[], status: FiltroStatus) =>
  status === 'TODOS' ? cortes : cortes.filter(({ corteStatus }) => corteStatus === status);

@Component({
  selector: 'app-historico-component',
  imports: [
    FormsModule,
    CabecalhoComponent,
    CampoBuscaComponent,
    EstadoListaComponent,
    FiltroComponent,
    ListaCortesComponent,
  ],
  templateUrl: './historico-component.html',
  styleUrl: './historico-component.scss',
})
export class HistoricoComponent {
  private readonly corteService = inject(CorteService);
  private readonly divergenciaService = inject(DivergenciaService);

  protected readonly mesMaximo = mesParaInput(mesDe(new Date()));
  protected readonly mesSelecionado = signal(this.mesMaximo);
  protected readonly erroDoMes = computed(() =>
    this.mesSelecionado() > this.mesMaximo ? 'Escolha até o mês atual' : '',
  );

  protected readonly mesBuscado = signal('');
  private readonly cortes = signal<CorteResponse[]>([]);
  private buscaEmAndamento?: Subscription;

  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);
  protected readonly concluida = signal(false);

  protected readonly termo = signal('');
  protected readonly status = signal<FiltroStatus>('TODOS');
  protected readonly total = computed(() => this.cortes().length);
  protected readonly filtrando = computed(
    () => this.termo().trim() !== '' || this.status() !== 'TODOS',
  );

  private readonly cortesPorTexto = computed(() =>
    this.cortes().filter(({ nomeModelo, loteFormatado }) =>
      contemTexto([nomeModelo, loteFormatado], this.termo()),
    ),
  );
  protected readonly cortesExibidos = computed(() =>
    filtrarPorStatus(this.cortesPorTexto(), this.status()),
  );
  protected readonly filtros = computed(() =>
    FILTROS.map((filtro) => ({
      ...filtro,
      quantidade: filtrarPorStatus(this.cortesPorTexto(), filtro.valor).length,
    })),
  );

  protected readonly resumo = computed(() => {
    const referencia = mesDoInput(this.mesBuscado());
    const exibidos = this.cortesExibidos().length;
    const quantidade = this.filtrando() ? `${exibidos} de ${this.total()}` : `${this.total()}`;

    return `${quantidade} ${this.total() === 1 ? 'corte' : 'cortes'} em ${nomeDoMes(referencia)} de ${referencia.ano}`;
  });

  protected readonly mensagemVazia = computed(() => {
    if (!this.mesBuscado()) return 'Escolha um mês e clique em Buscar.';
    return this.total()
      ? 'Nenhum corte corresponde aos filtros.'
      : 'Nenhum corte registrado neste mês.';
  });

  protected buscar(): void {
    if (this.erroDoMes()) return;
    if (!this.mesSelecionado()) this.mesSelecionado.set(this.mesMaximo);

    if (this.mesSelecionado() !== this.mesBuscado()) {
      this.limparFiltros();
      this.cortes.set([]);
      this.concluida.set(false);
    }
    this.mesBuscado.set(this.mesSelecionado());
    this.recarregar();
  }

  protected recarregar(): void {
    const { mes, ano } = mesDoInput(this.mesBuscado());

    this.falhou.set(false);
    this.carregando.set(true);
    this.divergenciaService.atualizar();

    this.buscaEmAndamento?.unsubscribe();
    this.buscaEmAndamento = this.corteService
      .buscarCortesDoMes(mes, ano, true)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (cortes) => {
          this.cortes.set(cortes);
          this.concluida.set(true);
        },
        error: () => this.falhou.set(true),
      });
  }

  protected limparFiltros(): void {
    this.termo.set('');
    this.status.set('TODOS');
  }
}

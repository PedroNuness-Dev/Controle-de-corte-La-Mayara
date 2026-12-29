import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { finalize, map, Subscription } from 'rxjs';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { QuantidadeDeCortes } from '../../interfaces/corte/QuantidadeDeCortesResponse';
import { AvisoService } from '../../services/aviso/aviso-service';
import { CorteService } from '../../services/corte/corte-service';
import { DivergenciaService } from '../../services/divergencia/divergencia-service';
import { LoteService } from '../../services/lote/lote-service';
import { RelatorioService } from '../../services/relatorio/relatorio-service';
import { ehDeOutroMes } from '../../utils/corte';
import { mesDe, nomeDoMes } from '../../utils/data';
import { AbasComponent } from '../abas-component/abas-component';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';
import { CampoBuscaComponent } from '../campo-busca-component/campo-busca-component';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { ListaCortesComponent } from '../lista-cortes-component/lista-cortes-component';
import { NovoCorteComponent } from '../novo-corte-component/novo-corte-component';
import { ResumoMesComponent } from '../resumo-mes-component/resumo-mes-component';

const ABAS = ['Geral', 'Pendentes', 'Enfestados', 'Cortados', 'Cancelados'].map((rotulo) => ({
  rota: `/cortes/${rotulo}`,
  rotulo,
}));

const STATUS_POR_ABA: Record<string, string | undefined> = {
  Pendentes: 'pendente',
  Enfestados: 'enfestado',
  Cortados: 'cortado',
  Cancelados: 'cancelado',
};

@Component({
  selector: 'app-content-component',
  imports: [
    AbasComponent,
    CabecalhoComponent,
    CampoBuscaComponent,
    EstadoListaComponent,
    ListaCortesComponent,
    NovoCorteComponent,
    ResumoMesComponent,
  ],
  templateUrl: './content-component.html',
  styleUrl: './content-component.scss',
})
export class ContentComponent {
  private readonly corteService = inject(CorteService);
  private readonly divergenciaService = inject(DivergenciaService);
  private readonly loteService = inject(LoteService);
  private readonly relatorioService = inject(RelatorioService);
  private readonly avisoService = inject(AvisoService);

  private readonly hoje = new Date();
  private readonly mesAtual = mesDe(this.hoje);

  protected readonly abas = ABAS;
  protected readonly nomeDoMesAtual = nomeDoMes(this.mesAtual);
  protected readonly dataDeHoje = this.hoje.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  protected readonly aba = signal<string>('Geral');
  private readonly termoAplicado = signal('');
  private readonly cortes = signal<CorteResponse[]>([]);
  private readonly corteRecente = signal<CorteResponse | null>(null);
  private buscaEmAndamento?: Subscription;

  protected readonly termo = signal('');
  protected readonly loteAtual = signal('');
  protected readonly quantidades = signal<QuantidadeDeCortes | undefined>(undefined);
  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);
  protected readonly criando = signal(false);

  protected readonly idRecente = computed(() => this.corteRecente()?.id ?? null);

  protected readonly cortesExibidos = computed(() => {
    const recente = this.corteRecente();
    if (!recente) return this.cortes();

    return [recente, ...this.cortes().filter(({ id }) => id !== recente.id)];
  });

  protected readonly mensagemVazia = computed(() =>
    this.termoAplicado()
      ? `Nenhum corte encontrado para "${this.termoAplicado()}".`
      : 'Nenhum corte por aqui neste mês.',
  );

  constructor() {
    inject(ActivatedRoute)
      .params.pipe(
        map((params) => params['tipo'] ?? 'Geral'),
        takeUntilDestroyed(),
      )
      .subscribe((aba) => this.abrirAba(aba));

    this.buscarLote();
    this.buscarQuantidades();
  }

  protected buscar(): void {
    this.termoAplicado.set(this.termo().trim());
    this.cortes.set([]);
    this.recarregar();
  }

  protected recarregar(): void {
    this.falhou.set(false);
    this.carregando.set(true);
    this.divergenciaService.atualizar();

    this.buscaEmAndamento?.unsubscribe();
    this.buscaEmAndamento = this.requisicaoDeCortes()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (cortes) => this.receberCortes(cortes),
        error: () => this.falhou.set(true),
      });
  }

  protected aoCriar(corte: CorteResponse): void {
    this.corteRecente.set(corte);
    this.criando.set(false);
    this.avisoService.sucesso('Corte adicionado.');
    this.buscarLote();
    this.atualizarTela();
  }

  protected aoAtualizar(corte: CorteResponse): void {
    if (this.aba() === 'Cancelados') {
      this.atualizarTela();
      return;
    }
    this.substituir(corte);
    this.divergenciaService.atualizar();
    this.buscarQuantidades();
  }

  protected aoCancelar(corte: CorteResponse): void {
    this.substituir(corte);
    this.atualizarTela();
  }

  protected aoExcluir({ id }: CorteResponse): void {
    if (id === this.idRecente()) this.corteRecente.set(null);
    this.cortes.update((cortes) => cortes.filter((corte) => corte.id !== id));
    this.atualizarTela();
  }

  protected buscarLote(): void {
    this.loteService.buscarLote().subscribe({
      next: ({ numero_lote }) => this.loteAtual.set(numero_lote),
      error: () => undefined,
    });
  }

  private abrirAba(aba: string): void {
    this.aba.set(aba);
    this.termo.set('');
    this.corteRecente.set(null);
    this.buscar();
  }

  private atualizarTela(): void {
    this.recarregar();
    this.buscarQuantidades();
  }

  private buscarQuantidades(): void {
    const { mes, ano } = this.mesAtual;

    this.relatorioService.buscarQuantidadeDeCortesDoMes(mes, ano).subscribe({
      next: (quantidades) => this.quantidades.set(quantidades),
      error: () => undefined,
    });
  }

  private requisicaoDeCortes() {
    const { mes, ano } = this.mesAtual;
    const termo = this.termoAplicado();
    const status = STATUS_POR_ABA[this.aba()];

    if (termo) return this.corteService.buscarCortePorNomeOuLote(termo, mes, ano);
    if (status) return this.corteService.buscarCortesDoMesPorStatus(status, ano, mes);
    return this.corteService.buscarCortesDoMes(mes, ano, false);
  }

  /** Cortes que sobraram de outros meses vêm primeiro; o resto mantém a ordem da API. */
  private receberCortes(cortes: CorteResponse[]): void {
    const deOutroMes = (corte: CorteResponse) => Number(ehDeOutroMes(corte, this.hoje));
    this.cortes.set([...cortes].sort((a, b) => deOutroMes(b) - deOutroMes(a)));
  }

  private substituir(atualizado: CorteResponse): void {
    if (atualizado.id === this.idRecente()) this.corteRecente.set(atualizado);
    this.cortes.update((cortes) =>
      cortes.map((corte) => (corte.id === atualizado.id ? atualizado : corte)),
    );
  }
}

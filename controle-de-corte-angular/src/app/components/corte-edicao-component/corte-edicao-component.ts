import { Component, computed, ElementRef, inject, input, OnInit, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Entrada } from '../../directives/entrada';
import { CortadorResponse } from '../../interfaces/cortador/CortadorResponse';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { EnfestadorResponse } from '../../interfaces/enfestador/EnfestadorResponse';
import { paraAtualizacao } from '../../utils/corte';
import { focarPrimeiroErro } from '../../utils/formulario';
import {
  loteValido,
  obrigatorio,
  obrigatorioComCortador,
  quantidadeValida,
} from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';

/** Mantém na lista quem já está no corte, mesmo que tenha sido desativado depois. */
function comAtual<T extends { id: number | null }>(ativos: T[], atual: T | null): T[] {
  return atual && !ativos.some(({ id }) => id === atual.id) ? [atual, ...ativos] : ativos;
}

@Component({
  selector: 'app-corte-edicao-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './corte-edicao-component.html',
  styleUrl: './corte-edicao-component.scss',
})
export class CorteEdicaoComponent implements OnInit {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly corte = input.required<CorteResponse>();
  readonly cortadores = input.required<CortadorResponse[]>();
  readonly enfestadores = input.required<EnfestadorResponse[]>();
  readonly salvando = input(false);

  readonly salvar = output<CorteUpdateRequest>();
  readonly cancelar = output<void>();

  protected readonly opcoesCortador = computed(() =>
    comAtual(this.cortadores(), this.corte().cortador),
  );
  protected readonly opcoesEnfestador = computed(() =>
    comAtual(this.enfestadores(), this.corte().enfestador),
  );

  protected readonly formulario = this.fb.group({
    nomeModelo: ['', obrigatorio('Informe o nome do modelo')],
    loteFormatado: ['', loteValido],
    quantidadeTotal: this.fb.control<number | null>(null, quantidadeValida),
    idEnfestador: this.fb.control<number | null>(
      null,
      obrigatorioComCortador('Selecione o enfestador antes do cortador'),
    ),
    idCortador: this.fb.control<number | null>(null),
    dataDeCorte: this.fb.control<string | null>(
      null,
      obrigatorioComCortador('Informe a data de corte'),
    ),
    observacao: this.fb.control<string | null>(null),
  });

  protected readonly campos = this.formulario.controls;

  constructor() {
    this.campos.idCortador.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.campos.idEnfestador.updateValueAndValidity();
      this.campos.dataDeCorte.updateValueAndValidity();
    });
  }

  ngOnInit(): void {
    this.formulario.setValue(paraAtualizacao(this.corte()));
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    const valores = this.formulario.getRawValue();
    this.salvar.emit({ ...valores, dataDeCorte: valores.dataDeCorte || null });
  }
}

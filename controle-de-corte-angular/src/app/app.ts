import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AvisosComponent } from './components/avisos-component/avisos-component';
import { ConfirmacaoComponent } from './components/confirmacao-component/confirmacao-component';
import { EntradaComponent } from './components/entrada-component/entrada-component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AvisosComponent, ConfirmacaoComponent, EntradaComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}

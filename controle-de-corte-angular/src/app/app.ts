import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AvisosComponent } from './components/avisos-component/avisos-component';
import { ConfirmacaoComponent } from './components/confirmacao-component/confirmacao-component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AvisosComponent, ConfirmacaoComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}

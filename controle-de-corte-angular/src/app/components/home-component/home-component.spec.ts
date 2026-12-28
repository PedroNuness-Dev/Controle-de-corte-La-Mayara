import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home-component';

describe('HomeComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    expect(TestBed.createComponent(HomeComponent).componentInstance).toBeTruthy();
  });
});

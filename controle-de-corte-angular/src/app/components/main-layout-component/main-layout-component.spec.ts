import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MainLayoutComponent } from './main-layout-component';

describe('MainLayoutComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    expect(TestBed.createComponent(MainLayoutComponent).componentInstance).toBeTruthy();
  });
});

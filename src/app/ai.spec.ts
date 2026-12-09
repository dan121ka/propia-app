import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AiService } from './ai';

describe('AiService', () => {
  let service: AiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should suggest peripheral options and return filters when input contains "500" and "perros"', async () => {
    const result = await firstValueFrom(service.analyzeRequest('Busco casa para perros por 500 dólares'));

    expect(result).toBeDefined();
    expect(result.filters.maxPrice).toBe(500);
    expect(result.filters.features).toContain('patio');
    expect(result.filters.features).toContain('mascotas');
    expect(result.message).toContain('periféricas');

    // Verificar que activeFilters$ se actualizó en el BehaviorSubject
    expect(service.getCurrentFilters().maxPrice).toBe(500);
    expect(service.getCurrentFilters().features).toEqual(['patio', 'mascotas']);
  });

  it('should reset filters when requested', () => {
    service.resetFilters();
    expect(service.getCurrentFilters()).toEqual({});
  });
});

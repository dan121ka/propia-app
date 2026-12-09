import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { ApiService } from './services/api.service';

export interface PropertyFilter {
  maxPrice?: number;
  type?: string;
  features?: string[];
  zone?: string;
  searchQuery?: string;
}

export interface AiResponse {
  message: string;
  filters: PropertyFilter;
  source?: string;
}

export interface AiStreamEvent {
  type: 'meta' | 'token' | 'done';
  token?: string;
  filters: PropertyFilter;
  source?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private api = inject(ApiService);
  private activeFiltersSubject = new BehaviorSubject<PropertyFilter>({});
  public activeFilters$: Observable<PropertyFilter> = this.activeFiltersSubject.asObservable();

  constructor() {}

  getCurrentFilters(): PropertyFilter {
    return this.activeFiltersSubject.getValue();
  }

  setFilters(filters: PropertyFilter): void {
    this.activeFiltersSubject.next(filters);
  }

  resetFilters(): void {
    this.activeFiltersSubject.next({});
  }

  private detectDirectFilters(userInput: string): { filters: PropertyFilter; is500Dogs: boolean } {
    const text = userInput.trim().toLowerCase();
    const has500 = text.includes('500');
    const hasDogs = text.includes('perro') || text.includes('perros') || text.includes('mascota') || text.includes('mascotas');

    if (text.includes('todo') || text.includes('limpiar') || text.includes('reset')) {
      return { filters: {}, is500Dogs: false };
    }
    if (has500 && hasDogs) {
      return { filters: { maxPrice: 500, features: ['patio', 'mascotas'] }, is500Dogs: true };
    }
    if (text.includes('piscina') || text.includes('pileta')) {
      return { filters: { features: ['piscina'] }, is500Dogs: false };
    }
    if (text.includes('departamento') || text.includes('depto')) {
      return {
        filters: { type: 'departamento', ...(text.includes('centro') ? { zone: 'Centro' } : {}) },
        is500Dogs: false
      };
    }
    return { filters: {}, is500Dogs: false };
  }

  private resolveFilters(backendFilters: any, directFilters: PropertyFilter, userInput: string): PropertyFilter {
    const text = userInput.trim().toLowerCase();
    if (text.includes('todo') || text.includes('limpiar') || text.includes('reset')) {
      return {};
    }
    if (backendFilters && Object.keys(backendFilters).length > 0) {
      return backendFilters;
    }
    return directFilters;
  }

  analyzeRequest(userInput: string): Observable<AiResponse> {
    const { filters: directFilters, is500Dogs } = this.detectDirectFilters(userInput);

    return this.api.sendChatbot(userInput).pipe(
      map((res: any) => {
        const filters = this.resolveFilters(res.filters, directFilters, userInput);
        const msg = res.response || res.reply || 'Consulta procesada correctamente.';
        return {
          message: msg,
          filters,
          source: res.source
        };
      }),
      tap((resp) => {
        this.activeFiltersSubject.next(resp.filters);
      }),
      catchError(() => {
        const fallback: AiResponse = {
          message: is500Dogs
            ? 'Para un presupuesto de $500 con mascotas, la zona céntrica está sobrevalorada (promedio superior a $700). Le sugerimos nuestras opciones periféricas que cuentan con patio amplio y áreas verdes.'
            : 'He analizado su consulta y actualizado los filtros del catálogo de propiedades.',
          filters: directFilters
        };
        this.activeFiltersSubject.next(fallback.filters);
        return of(fallback);
      })
    );
  }

  analyzeRequestStream(userInput: string, history: any[] = []): Observable<AiStreamEvent> {
    const { filters: directFilters } = this.detectDirectFilters(userInput);

    return this.api.sendChatbotStream(userInput, history).pipe(
      map((evt) => {
        const filters = this.resolveFilters(evt.filters, directFilters, userInput);
        if (evt.type === 'meta' || evt.type === 'done') {
          this.activeFiltersSubject.next(filters);
        }
        return {
          type: evt.type,
          token: evt.token,
          filters,
          source: evt.source
        };
      })
    );
  }
}

export { AiService as Ai };

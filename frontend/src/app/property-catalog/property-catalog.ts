import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { AiService, PropertyFilter } from '../ai';
import { ApiService, Propiedad } from '../services/api.service';

export interface Property {
  id: number;
  title: string;
  description: string;
  type: string;
  price: number;
  zone: string;
  features: string[];
  imageUrl: string;
  rooms: number;
  bathrooms: number;
  area: number;
  isPeripheralSuggestion?: boolean;
}

@Component({
  selector: 'app-property-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="catalog-container">
      <!-- Barra superior con estado de filtros de IA -->
      <div class="catalog-header">
        <div>
          <h2 class="catalog-title">Catálogo de Inmuebles</h2>
          <p class="catalog-subtitle">Inmuebles sincronizados en tiempo real con la base de datos MySQL de PropIA</p>
        </div>

        <div class="filters-summary" *ngIf="activeFilters$ | async as filters">
          <div *ngIf="hasActiveFilters(filters)" class="active-badge-container">
            <span class="pulse-dot"></span>
            <span class="filter-label">Filtros Activos:</span>
            <span *ngIf="filters.maxPrice" class="active-tag">Hasta \${{ filters.maxPrice }}</span>
            <span *ngFor="let feat of filters.features" class="active-tag">{{ feat }}</span>
            <span *ngIf="filters.type" class="active-tag">{{ filters.type }}</span>
            <span *ngIf="filters.zone" class="active-tag">{{ filters.zone }}</span>
            <button class="btn-reset" (click)="resetFilters()" title="Restablecer">
              <i class="bi bi-x-lg"></i> Limpiar
            </button>
          </div>
          <div *ngIf="!hasActiveFilters(filters)" class="no-filter-tag">
            <i class="bi bi-check2-circle"></i> Mostrando catálogo completo
          </div>
        </div>
      </div>

      <!-- Contenedor reactivo con pipe async -->
      <ng-container *ngIf="filteredProperties$ | async as properties">
        <!-- Contador de resultados -->
        <div class="results-meta">
          <span>Se encontraron <strong>{{ properties.length }}</strong> inmuebles disponibles</span>
        </div>

        <!-- Cuadrícula de propiedades -->
        <div class="properties-grid" *ngIf="properties.length > 0; else noResults">
          <article class="property-card" *ngFor="let prop of properties">
            <!-- Imagen con badges -->
            <div class="card-media">
              <img [src]="prop.imageUrl" [alt]="prop.title" class="prop-img" loading="lazy" />
              <div class="badge-price">\${{ prop.price }} <small>/mes</small></div>
              <div class="badge-type" [ngClass]="prop.type">{{ prop.type | titlecase }}</div>
              <div *ngIf="prop.zone.toLowerCase().includes('perifer')" class="badge-zone">
                Zona Periférica
              </div>
            </div>

            <!-- Contenido de la tarjeta -->
            <div class="card-body">
              <div class="zone-text"><i class="bi bi-geo-alt"></i> {{ prop.zone }}</div>
              <h3 class="prop-title">{{ prop.title }}</h3>
              <p class="prop-desc">{{ prop.description }}</p>

              <!-- Métricas del inmueble -->
              <div class="prop-specs">
                <span title="Habitaciones"><i class="bi bi-door-closed"></i> {{ prop.rooms }} hab</span>
                <span title="Baños"><i class="bi bi-droplet"></i> {{ prop.bathrooms }} baños</span>
                <span title="Superficie"><i class="bi bi-bounding-box"></i> {{ prop.area }} m²</span>
              </div>

              <!-- Tags de características -->
              <div class="features-list">
                <span 
                  *ngFor="let feat of prop.features" 
                  class="feature-pill"
                  [ngClass]="{'highlight-feature': isFeatureHighlighted(feat)}">
                  <i [class]="getFeatureIcon(feat)"></i> {{ feat }}
                </span>
              </div>

              <!-- Botón de acción -->
              <div class="card-footer">
                <button type="button" class="btn-action" (click)="contactAgent(prop)">
                  Solicitar Información
                </button>
              </div>
            </div>
          </article>
        </div>

        <!-- Estado vacío si no hay coincidencias -->
        <ng-template #noResults>
          <div class="empty-state">
            <div class="empty-icon"><i class="bi bi-search"></i></div>
            <h3>Sin coincidencias exactas</h3>
            <p>El agente de IA no encontró propiedades con los criterios solicitados. Puede ampliar el presupuesto o eliminar restricciones.</p>
            <button class="btn-reset-large" (click)="resetFilters()">
              Ver todas las propiedades
            </button>
          </div>
        </ng-template>
      </ng-container>
    </div>
  `,
  styles: [`
    .catalog-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-family: inherit;
    }

    .catalog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      background: #ffffff;
      padding: 18px 22px;
      border-radius: 12px;
      border: 1px solid #cbd5e1;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .catalog-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
    }

    .catalog-subtitle {
      margin: 4px 0 0;
      font-size: 0.82rem;
      color: #64748b;
    }

    .active-badge-container {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      padding: 6px 14px;
      border-radius: 6px;
      flex-wrap: wrap;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      background: #059669;
      border-radius: 50%;
    }

    .filter-label {
      font-size: 0.78rem;
      font-weight: 700;
      color: #065f46;
    }

    .active-tag {
      background: #d1fae5;
      color: #065f46;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid #6ee7b7;
    }

    .btn-reset {
      background: #fee2e2;
      border: 1px solid #fca5a5;
      color: #991b1b;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .btn-reset:hover {
      background: #fecaca;
    }

    .no-filter-tag {
      font-size: 0.8rem;
      color: #475569;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 6px 12px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;
    }

    .results-meta {
      font-size: 0.85rem;
      color: #475569;
      padding: 0 4px;
    }

    .properties-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 20px;
    }

    .property-card {
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      overflow: clip;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
      transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      display: flex;
      flex-direction: column;
    }

    .property-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 34px -6px rgba(15, 23, 42, 0.12);
      border-color: #bae6fd;
    }

    .card-media {
      position: relative;
      aspect-ratio: 16 / 10;
      background: #e2e8f0;
      overflow: clip;
    }

    .prop-img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }

    .property-card:hover .prop-img {
      transform: scale(1.05);
    }

    .badge-price {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(11, 17, 32, 0.85);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(56, 189, 248, 0.28);
      color: #38bdf8;
      font-size: 1rem;
      font-weight: 800;
      padding: 5px 11px;
      border-radius: 8px;
    }

    .badge-price small {
      font-size: 0.72rem;
      color: #94a3b8;
      font-weight: 400;
    }

    .badge-type {
      position: absolute;
      top: 12px;
      right: 12px;
      background: #ffffff;
      color: #0f172a;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 4px;
      border: 1px solid #cbd5e1;
    }

    .badge-zone {
      position: absolute;
      bottom: 10px;
      left: 12px;
      background: #047857;
      color: white;
      font-size: 0.72rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 4px;
    }

    .card-body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .zone-text {
      font-size: 0.75rem;
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 4px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .prop-title {
      margin: 0 0 6px;
      font-size: 1rem;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.3;
    }

    .prop-desc {
      margin: 0 0 12px;
      font-size: 0.82rem;
      color: #64748b;
      line-height: 1.45;
      flex: 1;
    }

    .prop-specs {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-top: 1px solid #f1f5f9;
      border-bottom: 1px solid #f1f5f9;
      font-size: 0.76rem;
      color: #475569;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .prop-specs span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .features-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 16px;
    }

    .feature-pill {
      background: #f1f5f9;
      color: #475569;
      font-size: 0.72rem;
      font-weight: 500;
      padding: 3px 8px;
      border-radius: 4px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 1px solid #e2e8f0;
    }

    .highlight-feature {
      background: #eff6ff;
      color: #1e40af;
      border-color: #bfdbfe;
      font-weight: 700;
    }

    .card-footer {
      margin-top: auto;
    }

    .btn-action {
      width: 100%;
      padding: 9px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      color: #0f172a;
      font-size: 0.84rem;
      font-weight: 600;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-action:hover {
      background: #2563eb;
      color: white;
      border-color: #2563eb;
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
      background: white;
      border-radius: 12px;
      border: 1px dashed #cbd5e1;
    }

    .empty-icon {
      font-size: 2rem;
      color: #64748b;
      margin-bottom: 8px;
    }

    .empty-state h3 {
      margin: 0 0 6px;
      color: #0f172a;
    }

    .empty-state p {
      color: #64748b;
      max-width: 420px;
      margin: 0 auto 16px;
      font-size: 0.85rem;
    }

    .btn-reset-large {
      padding: 9px 18px;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
    }
  `]
})
export class PropertyCatalogComponent implements OnInit {
  private aiService = inject(AiService);
  private api = inject(ApiService);

  public activeFilters$: Observable<PropertyFilter> = this.aiService.activeFilters$;

  private rawProperties$ = this.api.getPropiedades().pipe(
    map((props) => props.map((p) => this.mapToProperty(p)))
  );

  public filteredProperties$: Observable<Property[]> = combineLatest([
    this.rawProperties$,
    this.activeFilters$
  ]).pipe(
    map(([properties, filters]) => this.applyFilters(properties, filters))
  );

  ngOnInit(): void {}

  private mapToProperty(p: Propiedad): Property {
    const featArray = typeof p.features === 'string'
      ? p.features.split(',').map(f => f.trim())
      : (p.features || []);

    return {
      id: p.id,
      title: p.nombre,
      description: p.descripcion,
      type: p.tipo,
      price: Number(p.precio),
      zone: p.zona,
      features: featArray,
      imageUrl: p.imagen,
      rooms: p.habitaciones || 2,
      bathrooms: p.banos || 1,
      area: p.superficie || 100,
      isPeripheralSuggestion: p.zona.toLowerCase().includes('perifer')
    };
  }

  private applyFilters(properties: Property[], filters: PropertyFilter): Property[] {
    if (!filters || Object.keys(filters).length === 0) {
      return properties;
    }

    return properties.filter((prop) => {
      if (filters.maxPrice !== undefined && prop.price > filters.maxPrice) {
        return false;
      }

      if (filters.type && prop.type.toLowerCase() !== filters.type.toLowerCase()) {
        return false;
      }

      if (filters.zone && !prop.zone.toLowerCase().includes(filters.zone.toLowerCase())) {
        return false;
      }

      if (filters.features && filters.features.length > 0) {
        const hasAllFeatures = filters.features.every((requiredFeature) =>
          prop.features.some((f) => f.toLowerCase().includes(requiredFeature.toLowerCase()))
        );
        if (!hasAllFeatures) {
          return false;
        }
      }

      return true;
    });
  }

  hasActiveFilters(filters: PropertyFilter): boolean {
    return Boolean(
      filters &&
      (filters.maxPrice !== undefined ||
       (filters.features && filters.features.length > 0) ||
       filters.type ||
       filters.zone)
    );
  }

  isFeatureHighlighted(feature: string): boolean {
    const current = this.aiService.getCurrentFilters();
    if (!current.features) return false;
    return current.features.some((f) => f.toLowerCase() === feature.toLowerCase());
  }

  getFeatureIcon(feature: string): string {
    const f = feature.toLowerCase();
    if (f.includes('patio')) return 'bi bi-tree';
    if (f.includes('mascota')) return 'bi bi-heart';
    if (f.includes('cochera') || f.includes('garaje')) return 'bi bi-car-front';
    if (f.includes('parrilla')) return 'bi bi-fire';
    if (f.includes('jardin')) return 'bi bi-flower1';
    if (f.includes('balcon')) return 'bi bi-building';
    if (f.includes('ascensor')) return 'bi bi-arrow-down-up';
    if (f.includes('seguridad')) return 'bi bi-shield-check';
    if (f.includes('piscina')) return 'bi bi-water';
    if (f.includes('amoblado')) return 'bi bi-lamp';
    return 'bi bi-check2';
  }

  resetFilters(): void {
    this.aiService.resetFilters();
  }

  contactAgent(prop: Property): void {
    alert(`Ha solicitado información para: ${prop.title} ($${prop.price}/mes en ${prop.zone}).`);
  }
}

export { PropertyCatalogComponent as PropertyCatalog };

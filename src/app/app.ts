import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { AiAssistantComponent } from './ai-assistant/ai-assistant';
import { PropertyCatalogComponent } from './property-catalog/property-catalog';
import { ApiService, Servicio, NosotrosItem, PrecioPlan, GaleriaItem, ContactoPayload } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, AiAssistantComponent, PropertyCatalogComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, AfterViewInit {
  protected readonly title = signal('PropIA - Portal Inmobiliario Inteligente');
  private api = inject(ApiService);
  @ViewChild('heroVideo') private heroVideo?: ElementRef<HTMLVideoElement>;

  // Estado UI y navegación
  isScrolled = signal<boolean>(false);
  showScrollTop = signal<boolean>(false);
  mobileMenuOpen = signal<boolean>(false);
  activeSection = signal<string>('inicio');

  // Observables para datos dinámicos desde MySQL / Backend
  servicios$!: Observable<Servicio[]>;
  nosotros$!: Observable<NosotrosItem[]>;
  precios$!: Observable<PrecioPlan[]>;
  galeria$!: Observable<GaleriaItem[]>;

  // Formulario de contacto
  contactoData: ContactoPayload = {
    nombre: '',
    email: '',
    telefono: '',
    asunto: 'Consulta sobre propiedad',
    mensaje: ''
  };

  contactoEnviando = signal<boolean>(false);
  contactoEnviado = signal<boolean>(false);
  contactoError = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.ensureHeroVideoPlayback();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const y = window.scrollY || 0;
    this.isScrolled.set(y > 24);
    this.showScrollTop.set(y > 520);
  }

  ensureHeroVideoPlayback(): void {
    const video = this.heroVideo?.nativeElement;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignorar bloqueo preventivo si el navegador requiere interacción
      });
    }
  }

  cargarDatos(): void {
    this.servicios$ = this.api.getServicios();
    this.nosotros$ = this.api.getNosotros();
    this.precios$ = this.api.getPrecios();
    this.galeria$ = this.api.getGaleria();
  }

  enviarContacto(): void {
    if (!this.contactoData.nombre || !this.contactoData.email || !this.contactoData.mensaje) {
      this.contactoError.set('Por favor complete los campos obligatorios: Nombre, Email y Mensaje.');
      return;
    }

    this.contactoEnviando.set(true);
    this.contactoError.set(null);

    this.api.sendContacto(this.contactoData).subscribe({
      next: () => {
        this.contactoEnviando.set(false);
        this.contactoEnviado.set(true);
        this.contactoData = {
          nombre: '',
          email: '',
          telefono: '',
          asunto: 'Consulta sobre propiedad',
          mensaje: ''
        };
        setTimeout(() => this.contactoEnviado.set(false), 6000);
      },
      error: () => {
        this.contactoEnviando.set(false);
        this.contactoError.set('No se pudo enviar el mensaje. Verifique que el backend y MySQL esten activos.');
      }
    });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  scrollToSection(sectionId: string): void {
    this.activeSection.set(sectionId);
    this.mobileMenuOpen.set(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../ai';

interface ChatMessage {
  sender: 'user' | 'ia';
  text: string;
  time: string;
  filtersApplied?: any;
  isStreaming?: boolean;
}

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ai-chat-card">
      <!-- Encabezado del Chat Profesional -->
      <div class="chat-header">
        <div class="agent-info">
          <div class="avatar">
            <i class="bi bi-cpu-fill"></i>
            <span class="status-indicator"></span>
          </div>
          <div>
            <h3 class="agent-title">Asistente IA PropIA</h3>
            <p class="agent-subtitle">Ollama / Gemma 3 · Sistema en Línea</p>
          </div>
        </div>
        <button class="btn-clear" (click)="clearChat()" title="Reiniciar conversación">
          <i class="bi bi-arrow-clockwise"></i>
        </button>
      </div>

      <!-- Historial de mensajes -->
      <div class="chat-messages" #scrollContainer>
        <div class="welcome-box" *ngIf="chatHistory().length === 0">
          <p class="welcome-title">Asesor Inmobiliario Inteligente</p>
          <p class="welcome-desc">
            Indique sus requerimientos con lenguaje natural. El modelo de IA evalúa presupuestos, zonas urbanas y características para filtrar propiedades en tiempo real.
          </p>
          <div class="chips-title">Consultas de muestra recomendadas:</div>
          <div class="quick-chips">
            <button 
              *ngFor="let prompt of quickPrompts" 
              class="chip-btn"
              (click)="sendPrompt(prompt)">
              {{ prompt }}
            </button>
          </div>
        </div>

        <div 
          *ngFor="let msg of chatHistory()" 
          class="message-row"
          [ngClass]="{'msg-user': msg.sender === 'user', 'msg-ia': msg.sender === 'ia'}">
          
          <div class="msg-avatar" *ngIf="msg.sender === 'ia'">
            <i class="bi bi-robot"></i>
          </div>
          
          <div class="bubble">
            <div class="bubble-header">
              <span class="bubble-sender">{{ msg.sender === 'user' ? 'Usuario' : 'PropIA IA' }}</span>
              <span class="bubble-time">{{ msg.time }}</span>
            </div>
            <div class="bubble-text">{{ msg.text }}<span *ngIf="msg.isStreaming" class="typing-cursor">|</span></div>
            
            <div *ngIf="!msg.isStreaming && msg.filtersApplied && hasActiveKeys(msg.filtersApplied)" class="filter-badge">
              <i class="bi bi-funnel-fill"></i>
              <span>Filtros aplicados al catálogo:</span>
              <span *ngIf="msg.filtersApplied.maxPrice" class="tag">Max: \${{ msg.filtersApplied.maxPrice }}</span>
              <span *ngFor="let f of msg.filtersApplied.features" class="tag">{{ f }}</span>
              <span *ngIf="msg.filtersApplied.type" class="tag">{{ msg.filtersApplied.type }}</span>
              <span *ngIf="msg.filtersApplied.zone" class="tag">{{ msg.filtersApplied.zone }}</span>
            </div>
          </div>
          
          <div class="msg-avatar" *ngIf="msg.sender === 'user'">
            <i class="bi bi-person-fill"></i>
          </div>
        </div>

        <!-- Indicador de carga antes de recibir el primer token -->
        <div *ngIf="isLoading() && !isReceivingStream()" class="message-row msg-ia loading-row">
          <div class="msg-avatar"><i class="bi bi-cpu"></i></div>
          <div class="bubble loading-bubble">
            <span class="dots-loader"></span>
            <span>Gemma 3 está analizando el mercado...</span>
          </div>
        </div>
      </div>

      <!-- Barra de sugerencias si ya hay mensajes -->
      <div class="inline-chips" *ngIf="chatHistory().length > 0">
        <button 
          *ngFor="let prompt of quickPrompts" 
          class="chip-sm"
          [disabled]="isLoading()"
          (click)="sendPrompt(prompt)">
          {{ prompt }}
        </button>
      </div>

      <!-- Formulario de entrada -->
      <form class="chat-input-area" (ngSubmit)="sendMessage()">
        <input 
          type="text" 
          [ngModel]="userInput()"
          (ngModelChange)="userInput.set($event)"
          name="userInput"
          [disabled]="isLoading()"
          placeholder="Escriba su consulta (ej: Necesito casa para perros por $500)..." 
          class="chat-input"
          autocomplete="off"
        />
        <button 
          type="submit" 
          class="btn-send" 
          [disabled]="isLoading() || !userInput().trim()">
          <span>Enviar</span>
          <i class="bi bi-send-fill"></i>
        </button>
      </form>
    </div>
  `,
  styles: [`
    .ai-chat-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 580px;
      background: #ffffff;
      border-radius: 14px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
      border: 1px solid #cbd5e1;
      overflow: hidden;
      font-family: inherit;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: #0f172a;
      color: #ffffff;
      border-bottom: 2px solid #2563eb;
    }

    .agent-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      position: relative;
      width: 40px;
      height: 40px;
      background: #1e293b;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      color: #38bdf8;
      border: 1px solid #334155;
    }

    .status-indicator {
      position: absolute;
      bottom: -2px;
      right: -2px;
      width: 10px;
      height: 10px;
      background: #10b981;
      border-radius: 50%;
      border: 2px solid #0f172a;
    }

    .agent-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .agent-subtitle {
      margin: 2px 0 0;
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .btn-clear {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #ffffff;
      width: 34px;
      height: 34px;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.95rem;
      transition: background 0.2s;
    }

    .btn-clear:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .chat-messages {
      flex: 1;
      padding: 16px 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: #f8fafc;
    }

    .welcome-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 20px;
      text-align: center;
      color: #475569;
      margin: auto 0;
    }

    .welcome-title {
      font-weight: 700;
      font-size: 1.05rem;
      color: #0f172a;
      margin: 0 0 6px;
    }

    .welcome-desc {
      font-size: 0.85rem;
      line-height: 1.5;
      margin: 0 0 16px;
      color: #64748b;
    }

    .chips-title {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 10px;
      letter-spacing: 0.05em;
    }

    .quick-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
    }

    .chip-btn {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      color: #1e40af;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 6px 14px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .chip-btn:hover {
      background: #e2e8f0;
      border-color: #94a3b8;
    }

    .message-row {
      display: flex;
      gap: 10px;
      max-width: 88%;
      align-items: flex-start;
    }

    .msg-user {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .msg-ia {
      align-self: flex-start;
    }

    .msg-avatar {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      background: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;
      color: #334155;
    }

    .msg-user .msg-avatar {
      background: #1e3a8a;
      color: white;
    }

    .bubble {
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 0.88rem;
      line-height: 1.5;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .msg-user .bubble {
      background: #1e40af;
      color: #ffffff;
      border-bottom-right-radius: 2px;
    }

    .msg-ia .bubble {
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #cbd5e1;
      border-bottom-left-radius: 2px;
    }

    .bubble-header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 0.72rem;
      margin-bottom: 4px;
      opacity: 0.8;
    }

    .bubble-sender {
      font-weight: 700;
    }

    .filter-badge {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      font-size: 0.75rem;
      color: #047857;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    .tag {
      background: #ecfdf5;
      color: #065f46;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 600;
      border: 1px solid #a7f3d0;
    }

    .loading-bubble {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-style: italic;
    }

    .dots-loader {
      display: inline-block;
      width: 14px;
      height: 14px;
      border: 2px solid #94a3b8;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .inline-chips {
      display: flex;
      gap: 6px;
      padding: 8px 16px;
      background: #f1f5f9;
      overflow-x: auto;
      border-top: 1px solid #e2e8f0;
      white-space: nowrap;
    }

    .chip-sm {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      color: #334155;
      font-size: 0.75rem;
      padding: 4px 10px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.15s;
    }

    .chip-sm:hover:not(:disabled) {
      background: #e2e8f0;
      color: #0f172a;
    }

    .chat-input-area {
      display: flex;
      gap: 10px;
      padding: 14px 16px;
      background: #ffffff;
      border-top: 1px solid #cbd5e1;
    }

    .chat-input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .chat-input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }

    .btn-send {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 18px;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-send:hover:not(:disabled) {
      background: #1d4ed8;
    }

    .btn-send:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .typing-cursor {
      display: inline-block;
      margin-left: 2px;
      color: #2563eb;
      font-weight: 700;
      animation: blink-cursor 0.8s steps(2, start) infinite;
    }

    @keyframes blink-cursor {
      to { visibility: hidden; }
    }
  `]
})
export class AiAssistantComponent {
  private aiService = inject(AiService);
  @ViewChild('scrollContainer') private scrollContainer?: ElementRef<HTMLDivElement>;

  userInput = signal<string>('');
  isLoading = signal<boolean>(false);
  isReceivingStream = signal<boolean>(false);
  chatHistory = signal<ChatMessage[]>([]);

  readonly quickPrompts: string[] = [
    'Casa para perros por $500',
    'Departamentos en el centro',
    'Residencia con piscina',
    'Mostrar todo el catálogo'
  ];

  private scrollToBottom(): void {
    queueMicrotask(() => {
      const el = this.scrollContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  sendMessage(): void {
    const text = this.userInput().trim();
    if (!text || this.isLoading()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historySnapshot = this.chatHistory().slice(-4);

    this.chatHistory.update(list => [...list, { sender: 'user', text, time }]);
    this.userInput.set('');
    this.isLoading.set(true);
    this.isReceivingStream.set(false);
    this.scrollToBottom();

    let iaMessageAdded = false;

    this.aiService.analyzeRequestStream(text, historySnapshot).subscribe({
      next: (evt) => {
        if (evt.type === 'token' && evt.token) {
          if (!iaMessageAdded) {
            iaMessageAdded = true;
            this.isReceivingStream.set(true);
            const respTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            this.chatHistory.update(list => [
              ...list,
              {
                sender: 'ia',
                text: evt.token!,
                time: respTime,
                filtersApplied: evt.filters,
                isStreaming: true
              }
            ]);
          } else {
            this.chatHistory.update(list => {
              const updated = [...list];
              const last = updated[updated.length - 1];
              if (last && last.sender === 'ia') {
                updated[updated.length - 1] = { ...last, text: last.text + evt.token };
              }
              return updated;
            });
          }
          this.scrollToBottom();
        } else if (evt.type === 'done') {
          this.isLoading.set(false);
          this.isReceivingStream.set(false);
          if (iaMessageAdded) {
            this.chatHistory.update(list => {
              const updated = [...list];
              const last = updated[updated.length - 1];
              if (last && last.sender === 'ia') {
                updated[updated.length - 1] = {
                  ...last,
                  text: last.text.trim(),
                  filtersApplied: evt.filters,
                  isStreaming: false
                };
              }
              return updated;
            });
          }
          this.scrollToBottom();
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.isReceivingStream.set(false);
        this.chatHistory.update(list => [
          ...list,
          {
            sender: 'ia',
            text: 'No se pudo conectar con el servicio de IA.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        this.scrollToBottom();
      },
      complete: () => {
        this.isLoading.set(false);
        this.isReceivingStream.set(false);
      }
    });
  }

  sendPrompt(promptText: string): void {
    this.userInput.set(promptText);
    this.sendMessage();
  }

  clearChat(): void {
    this.chatHistory.set([]);
    this.aiService.resetFilters();
  }

  hasActiveKeys(filters: any): boolean {
    if (!filters) return false;
    return Object.keys(filters).length > 0;
  }
}

export { AiAssistantComponent as AiAssistant };

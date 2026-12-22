import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { McpChatService } from '../../core/services/mcp-chat.service';
import { TestSessionService } from '../../core/services/test-session.service';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

@Component({
  selector: 'app-mcp-chat',
  imports: [],
  templateUrl: './mcp-chat.component.html',
  styleUrl: './mcp-chat.component.css',
})
export class McpChatComponent implements OnInit, OnDestroy {
  readonly chat = inject(McpChatService);
  readonly session = inject(TestSessionService);

  readonly promptText = signal<string>('');
  readonly voiceSupported = signal<boolean>(this.detectVoiceSupport());
  readonly isListening = signal<boolean>(false);
  readonly voiceError = signal<string | null>(null);

  private recognition: SpeechRecognitionInstance | null = null;
  private baseTextBeforeVoice = '';

  readonly quickPrompts = [
    'Lista los proyectos disponibles',
    '¿Qué campañas activas tiene el proyecto 1?',
    'Comprueba el estado de la base de datos local',
    'Lista los módulos/tags del Swagger',
  ];

  ngOnInit(): void {
    void this.chat.loadModels();
  }

  ngOnDestroy(): void {
    this.stopVoice();
  }

  onModelChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.chat.selectModel(target.value);
  }

  onCacheToggle(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.chat.setUseCache(target.checked);
  }

  onPromptInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.promptText.set(target.value);
  }

  toggleVoice(): void {
    if (this.isListening()) {
      this.stopVoice();
      return;
    }

    const Ctor = this.getSpeechRecognitionConstructor();
    if (!Ctor) {
      this.voiceError.set('El navegador actual no soporta captura de voz (Web Speech API).');
      return;
    }

    this.voiceError.set(null);
    this.baseTextBeforeVoice = this.promptText().trim();

    const recognition = new Ctor();
    recognition.lang = 'es-ES';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let spoken = '';
      for (let i = 0; i < event.results.length; i += 1) {
        spoken += event.results[i][0]?.transcript ?? '';
      }
      const combined = this.baseTextBeforeVoice
        ? `${this.baseTextBeforeVoice} ${spoken.trim()}`
        : spoken.trim();
      this.promptText.set(combined);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        this.voiceError.set('Permiso de micrófono denegado en el navegador.');
      } else if (event.error === 'no-speech') {
        this.voiceError.set('No se detectó voz. Inténtalo de nuevo.');
      } else if (event.error !== 'aborted') {
        this.voiceError.set(`Error de voz: ${event.error}`);
      }
      this.isListening.set(false);
    };

    recognition.onend = () => {
      this.isListening.set(false);
      this.recognition = null;
    };

    this.recognition = recognition;
    this.isListening.set(true);
    recognition.start();
  }

  async onSend(): Promise<void> {
    this.stopVoice();
    const text = this.promptText().trim();
    if (!text || this.chat.isSending()) return;
    this.promptText.set('');
    await this.chat.sendMessage(text);
  }

  async onKeyDown(event: KeyboardEvent): Promise<void> {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      await this.onSend();
    }
  }

  async runQuickPrompt(prompt: string): Promise<void> {
    this.stopVoice();
    this.promptText.set('');
    await this.chat.sendMessage(prompt);
  }

  private stopVoice(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignorar si ya estaba detenido
      }
      this.recognition = null;
    }
    this.isListening.set(false);
  }

  private getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
    if (typeof window === 'undefined') return null;
    const win = window as WindowWithSpeech;
    return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
  }

  private detectVoiceSupport(): boolean {
    return this.getSpeechRecognitionConstructor() !== null;
  }
}

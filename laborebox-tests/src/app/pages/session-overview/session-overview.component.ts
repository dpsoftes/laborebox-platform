import { JsonPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { TestSessionService } from '../../core/services/test-session.service';

@Component({
  selector: 'app-session-overview',
  imports: [JsonPipe],
  templateUrl: './session-overview.component.html',
  styleUrl: './session-overview.component.css',
})
export class SessionOverviewComponent {
  readonly session = inject(TestSessionService);

  readonly tokenPreview = computed(() => {
    const token = this.session.accessToken();
    if (!token) return null;
    if (token.length <= 48) return token;
    return `${token.slice(0, 24)}...${token.slice(-16)}`;
  });

  async onRetryLogin(): Promise<void> {
    await this.session.loginWithCurrentSelection();
  }
}

import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ENVIRONMENT_LIST,
  EnvironmentKey,
  USER_PROFILE_LIST,
  UserRoleKey,
} from '../../core/config/test-profiles';
import { TestSessionService } from '../../core/services/test-session.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  readonly session = inject(TestSessionService);
  readonly environments = ENVIRONMENT_LIST;
  readonly userProfiles = USER_PROFILE_LIST;

  readonly envMenuOpen = signal<boolean>(true);
  readonly userMenuOpen = signal<boolean>(true);

  toggleEnvMenu(): void {
    this.envMenuOpen.update((open) => !open);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((open) => !open);
  }

  async onSelectEnv(key: EnvironmentKey): Promise<void> {
    await this.session.selectEnvironment(key);
  }

  async onSelectUserType(key: UserRoleKey): Promise<void> {
    await this.session.selectUserType(key);
  }
}

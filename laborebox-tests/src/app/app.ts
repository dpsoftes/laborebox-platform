import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TestSessionService } from './core/services/test-session.service';
import { SidebarComponent } from './layout/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly session = inject(TestSessionService);
  protected readonly title = signal('laborebox-tests');

  ngOnInit(): void {
    void this.session.loginWithCurrentSelection();
  }
}

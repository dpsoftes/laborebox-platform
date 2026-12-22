import { Routes } from '@angular/router';
import { McpChatComponent } from './pages/mcp-chat/mcp-chat.component';
import { SessionOverviewComponent } from './pages/session-overview/session-overview.component';

export const routes: Routes = [
  {
    path: '',
    component: SessionOverviewComponent,
  },
  {
    path: 'mcp-chat',
    component: McpChatComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];

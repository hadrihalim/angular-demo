import { Component, HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopNavComponent } from './shared/top-nav/top-nav.component';
import { SessionExpiryModalComponent } from './shared/session-expiry-modal/session-expiry-modal.component';
import { AuthService } from './core/auth.service';
import { SessionManagerService } from './core/session-manager.service';
import { TabSyncService } from './core/tab-sync.service';
import { ToastHostComponent } from './shared/toast-host/toast-host.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    TopNavComponent,
    SessionExpiryModalComponent,
    ToastHostComponent
  ],
  template: `
    <app-top-nav></app-top-nav>
    <router-outlet></router-outlet>
    <app-session-expiry-modal></app-session-expiry-modal>
    <app-toast-host></app-toast-host>
  `,
})
export class AppComponent {

  constructor(
    private auth: AuthService,
    private session: SessionManagerService,
    private tabSync: TabSyncService
  ) {

    // start session watcher
    this.session.start();
    this.session.markActivity();

    // restore session
    this.auth.loadSession();

    // MULTI-TAB SYNC
    this.tabSync.events$.subscribe(evt => {

      if (evt.name === 'LOGOUT') {
        this.auth.forceLocalLogout();
        return;
      }

      if (evt.name === 'REFRESHED') {
        this.auth.me().subscribe({
          next: u => (this.auth.user = u),
          error: () => this.auth.forceLocalLogout()
        });
      }
    });
  }

  @HostListener('window:mousemove')
  @HostListener('window:keydown')
  @HostListener('window:click')
  onActivity() {
    this.session.markActivity();
  }
}

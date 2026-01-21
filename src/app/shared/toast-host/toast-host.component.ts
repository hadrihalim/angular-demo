import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-wrap">
      <div
        class="toast"
        *ngFor="let t of (toast.toasts$ | async)"
        [class.success]="t.type==='success'"
        [class.info]="t.type==='info'"
        [class.warning]="t.type==='warning'"
        [class.error]="t.type==='error'"
        (click)="toast.dismiss(t.id)"
        role="status"
      >
        <div class="title">{{ title(t.type) }}</div>
        <div class="msg">{{ t.message }}</div>
      </div>
    </div>
  `,
  styles: [`
    .toast-wrap{
      position: fixed;
      top: 14px;
      right: 14px;
      display: grid;
      gap: 10px;
      z-index: 2000;
      width: min(360px, calc(100% - 28px));
    }
    .toast{
      cursor: pointer;
      background: #fff;
      border-radius: 12px;
      padding: 12px 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.18);
      border-left: 6px solid #999;
    }
    .toast.success{ border-left-color: #2e7d32; }
    .toast.info{ border-left-color: #1565c0; }
    .toast.warning{ border-left-color: #ed6c02; }
    .toast.error{ border-left-color: #d32f2f; }
    .title{
      font-weight: 700;
      margin-bottom: 4px;
      font-size: 13px;
      opacity: 0.9;
    }
    .msg{
      font-size: 13px;
      line-height: 1.35;
      word-break: break-word;
    }
  `]
})
export class ToastHostComponent {
  constructor(public toast: ToastService) {}

  title(type: string): string {
    if (type === 'success') return 'Success';
    if (type === 'warning') return 'Warning';
    if (type === 'error') return 'Error';
    return 'Info';
  }
}

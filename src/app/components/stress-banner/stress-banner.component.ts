import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stress-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stress-banner" [class.stress-banner--active]="active">
      <svg viewBox="0 0 24 24" fill="#ef4444" width="13" height="13" style="flex-shrink:0">
        <path d="M12.963 2.285a.75.75 0 0 0-1.071-.105 9.715 9.715 0 0 1-3.662 1.777C7.03 4.3 6 5.376 6 6.75c0 1.258.625 2.186 1.488 2.76.818.544 1.83.746 2.512.746a.75.75 0 0 0 .736-.834 5.25 5.25 0 0 1 .425-3.32.75.75 0 0 1 1.157-.117 9.716 9.716 0 0 1 2.424 5.12 3.75 3.75 0 0 0 2.222-2.12.75.75 0 0 0-.613-.984 6.75 6.75 0 0 1-3.42-8.794ZM4.002 18.003A8.966 8.966 0 0 0 12 22.002a8.966 8.966 0 0 0 7.998-3.999A9.957 9.957 0 0 1 12 16.002a9.956 9.956 0 0 1-7.998 2.001Z"/>
      </svg>
      <div class="stress-bar-track">
        <div class="stress-bar-fill" [style.width]="percent + '%'"></div>
      </div>
      <span class="stress-timer">{{ remaining }}</span>
      <button class="stress-stop-btn" (click)="stop.emit()">Stop</button>
    </div>
  `,
  styles: [`
    :host{display:block;min-width:0}
    .stress-banner{display:flex;align-items:center;gap:14px;min-width:0;height:0;margin:0 16px;padding:0 16px;overflow:hidden;border:1px solid transparent;border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface);opacity:0;transition:height var(--ntk-duration-slow) var(--ntk-ease-standard),opacity var(--ntk-duration-normal),margin var(--ntk-duration-slow) var(--ntk-ease-standard)}
    .stress-banner--active{height:52px;margin:12px 16px 0;padding:0 16px;border-color:rgb(239 68 68 / 24%);background:var(--ntk-color-surface-raised);opacity:1}
    .stress-banner svg{flex:0 0 auto}
    .stress-bar-track{flex:1;min-width:24px;height:6px;overflow:hidden;border-radius:var(--ntk-radius-pill);background:var(--ntk-color-border-strong)}
    .stress-bar-fill{height:100%;border-radius:inherit;background:var(--ntk-color-accent);transition:width 1s linear}
    .stress-timer{min-width:42px;color:var(--ntk-color-text-primary);font-family:var(--ntk-font-mono);font-size:var(--ntk-text-xs);font-weight:650;text-align:right;font-variant-numeric:tabular-nums}
    .stress-stop-btn{min-height:32px;padding:0 12px;border:1px solid rgb(239 68 68 / 30%);border-radius:var(--ntk-radius-sm);background:var(--ntk-color-danger-soft);color:var(--ntk-color-danger);font-size:var(--ntk-text-xs);font-weight:650;cursor:pointer;transition:background var(--ntk-duration-fast),border-color var(--ntk-duration-fast)}
    .stress-stop-btn:hover{border-color:var(--ntk-color-danger);background:rgb(239 68 68 / 18%)}
    .stress-banner button:focus-visible{outline:2px solid var(--ntk-color-focus);outline-offset:3px}
    @media(max-width:560px){.stress-banner,.stress-banner--active{margin-left:10px;margin-right:10px}.stress-banner--active{gap:9px;padding:0 10px}.stress-stop-btn{padding:0 9px}}
    @media(prefers-reduced-motion:reduce){.stress-banner,.stress-banner *{transition-duration:.01ms!important;animation-duration:.01ms!important}}
`]
})
export class StressBannerComponent {
  @Input() active: boolean = false;
  @Input() percent: number = 0;
  @Input() remaining: string = '0s';
  @Output() stop = new EventEmitter<void>();
}

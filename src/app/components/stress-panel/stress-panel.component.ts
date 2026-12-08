import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stress-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-stress">
      <div class="page-title-row">
        <h2 class="section-title">CPU stress test</h2>
        <span class="page-sub">Controlled FPU workload across logical processors</span>
      </div>

      <div *ngIf="!supported" class="feature-notice">Stress testing requires the signed PawnIO driver and supported live CPU temperature telemetry.</div>
      <div class="card stress-config-card">
        <div class="stress-row">
          <span class="field-label">Duration</span>
          <div class="seg-control">
            <button *ngFor="let d of durationPresets" class="seg-btn" [disabled]="!supported"
              [class.seg-btn--active]="stressSelectedDuration === d.value"
              (click)="selectDuration.emit(d.value)">
              {{ d.label }}
            </button>
          </div>
        </div>
        <div class="stress-row">
          <span class="field-label">Intensity</span>
          <div class="seg-control">
            <button *ngFor="let i of intensityPresets" class="seg-btn" [disabled]="!supported"
              [class.seg-btn--active]="stressSelectedIntensity === i"
              (click)="selectIntensity.emit(i)">
              {{ i }}
            </button>
          </div>
        </div>
        <button class="apply-btn" [disabled]="!supported && !stressActive" [class.apply-btn--stop]="stressActive" (click)="toggleStress.emit()">
          {{ stressActive ? 'Stop Stress Test' : 'Start Stress Test' }}
        </button>
      </div>

      <div class="card thread-grid-card">
        <div class="thread-header">
          <span class="field-label">Logical processor targets</span>
          <span *ngIf="stressActive" class="thread-badge">● RUNNING</span>
        </div>
        <div class="thread-grid">
          <div *ngFor="let c of threadCores" class="thread-cell" [class.thread-cell--active]="stressActive">
            <span class="thread-id">T{{ c }}</span>
            <span class="thread-pct" [class.thread-pct--on]="stressActive">{{ stressActive ? 'Targeted' : 'Ready' }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-width:0;color:var(--ntk-color-text-primary)}
    .page-stress{display:flex;flex-direction:column;gap:var(--ntk-space-5);min-width:0}
    .page-title-row{display:flex;flex-direction:column;gap:6px}
    .section-title{margin:0;color:var(--ntk-color-text-primary);font-size:var(--ntk-text-2xl);font-weight:650;letter-spacing:-.035em}
    .page-sub{color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-sm);line-height:1.5}
    .feature-notice{padding:14px 16px;border:1px solid rgb(245 158 11 / 25%);border-radius:var(--ntk-radius-md);background:var(--ntk-color-warning-soft);color:var(--ntk-color-warning);font-size:var(--ntk-text-sm);line-height:1.55}
    .card{display:flex;flex-direction:column;gap:var(--ntk-space-4);min-width:0;padding:clamp(16px,2vw,22px);border:1px solid var(--ntk-color-border);border-radius:var(--ntk-radius-lg);background:var(--ntk-color-surface);box-shadow:var(--ntk-shadow-surface)}
    .stress-config-card{gap:var(--ntk-space-5)}
    .stress-row{display:flex;flex-direction:column;gap:10px}
    .field-label{color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-xs);font-weight:700;text-transform:uppercase;letter-spacing:.07em}
    .seg-control{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:4px;border:1px solid var(--ntk-color-border);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-inset)}
    .stress-row:nth-child(2) .seg-control{grid-template-columns:repeat(4,minmax(0,1fr))}
    .seg-btn{min-width:0;min-height:40px;padding:7px 10px;border:1px solid transparent;border-radius:var(--ntk-radius-sm);background:transparent;color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-sm);font-weight:550;text-align:center;cursor:pointer;transition:background var(--ntk-duration-fast),border-color var(--ntk-duration-fast),color var(--ntk-duration-fast)}
    .seg-btn:hover:not(:disabled){background:var(--ntk-color-surface-raised);color:var(--ntk-color-text-primary)}
    .seg-btn--active{border-color:rgb(59 130 246 / 28%);background:var(--ntk-color-accent-soft);color:var(--ntk-color-accent-hover);font-weight:650}
    .seg-btn:disabled{opacity:.4;cursor:not--allowed}
    .apply-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin-top:2px;padding:0 18px;border:1px solid rgb(59 130 246 / 35%);border-radius:var(--ntk-radius-md);background:var(--ntk-color-accent);color:#fff;font-size:var(--ntk-text-sm);font-weight:650;cursor:pointer;transition:filter var(--ntk-duration-fast),background var(--ntk-duration-fast),border-color var(--ntk-duration-fast)}
    .apply-btn:hover:not(:disabled){filter:brightness(1.1)}
    .apply-btn:disabled{opacity:.4;cursor:not-allowed}
    .apply-btn--stop{border-color:rgb(239 68 68 / 35%);background:var(--ntk-color-danger-soft);color:var(--ntk-color-danger)}
    .apply-btn--stop:hover:not(:disabled){background:rgb(239 68 68 / 18%);filter:none}
    .thread-grid-card{gap:var(--ntk-space-4)}
    .thread-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:var(--ntk-space-3);border-bottom:1px solid var(--ntk-color-border)}
    .thread-badge{display:inline-flex;align-items:center;gap:7px;padding:5px 9px;border:1px solid rgb(34 197 94 / 24%);border-radius:var(--ntk-radius-pill);background:var(--ntk-color-success-soft);color:var(--ntk-color-success);font-size:var(--ntk-text-xs);font-weight:700;letter-spacing:.035em}
    .thread-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:var(--ntk-space-2)}
    .thread-cell{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:8px;min-width:0;padding:11px 12px;border:1px solid var(--ntk-color-border);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-inset);transition:border-color var(--ntk-duration-fast),background var(--ntk-duration-fast)}
    .thread-cell--active{border-color:rgb(59 130 246 / 30%);background:var(--ntk-color-accent-soft)}
    .thread-id{color:var(--ntk-color-text-secondary);font-family:var(--ntk-font-mono);font-size:var(--ntk-text-xs);font-weight:650}
    .thread-pct{color:var(--ntk-color-text-muted);font-size:10px;font-weight:600}
    .thread-pct--on{color:var(--ntk-color-accent-hover)}
    .page-stress button:focus-visible{outline:2px solid var(--ntk-color-focus);outline-offset:3px}
    @media(max-width:560px){.page-stress{gap:var(--ntk-space-4)}.section-title{font-size:var(--ntk-text-xl)}.seg-control{grid-template-columns:repeat(3,minmax(0,1fr))}.stress-row:nth-child(2) .seg-control{grid-template-columns:repeat(2,minmax(0,1fr))}.seg-btn{min-height:42px}.thread-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:14px}}
    @media(prefers-reduced-motion:reduce){.page-stress *{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}
`]
})
export class StressPanelComponent implements OnInit {
  @Input() supported = false;
  @Input() stressActive: boolean = false;
  @Input() stressDuration: number = 0;
  @Input() stressTotal: number = 60;
  @Input() stressSelectedDuration: number = 60;
  @Input() stressSelectedIntensity: string = 'Heavy';

  @Output() selectDuration = new EventEmitter<number>();
  @Output() selectIntensity = new EventEmitter<string>();
  @Output() toggleStress = new EventEmitter<void>();

  readonly durationPresets = [
    { label: '30s',    value: 30   },
    { label: '1 min',  value: 60   },
    { label: '5 min',  value: 300  },
    { label: '10 min', value: 600  },
    { label: '30 min', value: 1800 }
  ];
  readonly intensityPresets = ['Light', 'Medium', 'Heavy', 'Maximum'];
  threadCores: number[] = [];

  ngOnInit() {
    const coresCount = navigator.hardwareConcurrency || 8;
    this.threadCores = Array.from({ length: coresCount }, (_, i) => i + 1);
  }
}

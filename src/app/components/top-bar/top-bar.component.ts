import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({selector:'app-top-bar',standalone:true,imports:[CommonModule],template:\`
<header class="topbar">
  <div class="title-group"><div class="window-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div class="title-copy"><span class="application-title">NiyanTraK</span><span class="hardware-name" *ngIf="cpuName">{{cpuName}}</span></div></div>
  <div class="header-status"><span class="profile-indicator"></span><span class="profile-name">{{activeProfileLabel||'Manual'}}</span><span class="status-divider"></span><span class="system-status">{{statusText}}</span><span *ngIf="unsavedChanges" class="unsaved-indicator">Unsaved changes</span></div>
  <div class="header-actions"><div *ngIf="activeToast" class="toast-status" [class.toast-status--success]="activeToast.type==='success'" [class.toast-status--error]="activeToast.type==='error'"><span class="toast-status-dot"></span>{{activeToast.message}}</div><button *ngIf="isAboutPage" type="button" class="back-button" (click)="goBack()">← Back</button></div>
</header>
\`,styles:[\`
:host{display:block;flex:0 0 64px;min-height:64px}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:20px;height:64px;padding:0 24px;border-bottom:1px solid var(--ntk-color-border);background:var(--ntk-color-surface)}
.title-group{display:flex;align-items:center;gap:12px;min-width:0}
.window-mark{display:grid;grid-template-columns:repeat(2,7px);grid-template-rows:repeat(2,7px);gap:2px;padding:7px;border:1px solid rgb(59 130 246 / 28%);border-radius:9px;background:var(--ntk-color-accent-soft)}
.window-mark span{border-radius:1px;background:var(--ntk-color-accent-hover)}
.title-copy{display:flex;flex-direction:column;gap:2px;min-width:0}.application-title{color:var(--ntk-color-text-primary);font-size:13px;font-weight:700;letter-spacing:.03em}.hardware-name{overflow:hidden;color:var(--ntk-color-text-muted);font-size:10px;text-overflow:ellipsis;white-space:nowrap}
.header-status{display:flex;align-items:center;gap:9px;min-width:0;padding:8px 12px;border:1px solid var(--ntk-color-border);border-radius:var(--ntk-radius-pill);background:var(--ntk-color-surface-inset)}
.profile-indicator{width:7px;height:7px;flex:0 0 auto;border-radius:50%;background:var(--ntk-color-accent);box-shadow:0 0 9px rgb(59 130 246 / 45%)}
.profile-name{color:var(--ntk-color-text-primary);font-size:11px;font-weight:650;white-space:nowrap}.status-divider{width:1px;height:13px;background:var(--ntk-color-border-strong)}
.system-status{overflow:hidden;color:var(--ntk-color-text-secondary);font-family:var(--ntk-font-mono);font-size:10px;text-overflow:ellipsis;white-space:nowrap}.unsaved-indicator{color:var(--ntk-color-warning);font-size:10px;white-space:nowrap}
.header-actions{display:flex;align-items:center;justify-content:flex-end;min-width:80px}.toast-status{max-width:260px;overflow:hidden;color:var(--ntk-color-info);font-size:10px;text-overflow:ellipsis;white-space:nowrap}
.toast-status--success{color:var(--ntk-color-success)}.toast-status--error{color:var(--ntk-color-danger)}.toast-status-dot{display:inline-block;width:6px;height:6px;margin-right:7px;border-radius:50%;background:currentColor;vertical-align:middle}
.back-button{padding:7px 11px;border:1px solid var(--ntk-color-border-strong);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-raised);color:var(--ntk-color-text-primary);font-size:11px;cursor:pointer}.back-button:hover{border-color:var(--ntk-color-accent)}
@media(max-width:720px){:host{flex-basis:58px;min-height:58px}.topbar{height:58px;padding:0 12px;gap:8px}.hardware-name,.system-status,.status-divider,.header-actions{display:none}.header-status{padding:7px 9px}}
\`]}
)
export class TopBarComponent{
@Input() statusText='';@Input() activeProfileLabel='';@Input() activeToast:any=null;@Input() cpuName='';@Input() unsavedChanges=false;@Input() isAboutPage=false;
@Output() back=new EventEmitter<void>();goBack():void{this.back.emit()}
}
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
type AppPage='quick'|'monitoring'|'fancurve'|'stress'|'settings'|'about';
@Component({selector:'app-nav-rail',standalone:true,imports:[CommonModule],template:`
<aside class="sidebar">
  <div class="sidebar-brand"><img src="assets/icons/Workmark-transparent-2.png" alt="NiyanTraK"/><div class="brand-copy"><span class="brand-name">NIYANTRAK</span><span class="brand-caption">HARDWARE CONTROL</span></div></div>
  <div class="nav-section-label">WORKSPACE</div>
  <nav class="nav-list" aria-label="Main navigation">
    <button type="button" class="nav-item" [class.active]="activePage==='quick'" [attr.aria-current]="activePage==='quick'?'page':null" (click)="setPage('quick')"><span class="nav-icon">▦</span><span>Overview</span></button>
    <button type="button" class="nav-item" [class.active]="activePage==='monitoring'" [attr.aria-current]="activePage==='monitoring'?'page':null" (click)="setPage('monitoring')"><span class="nav-icon">⌁</span><span>Monitoring</span></button>
    <button type="button" class="nav-item" [class.active]="activePage==='fancurve'" [attr.aria-current]="activePage==='fancurve'?'page':null" (click)="setPage('fancurve')"><span class="nav-icon">✳</span><span>Cooling</span></button>
    <button type="button" class="nav-item" [class.active]="activePage==='stress'" [attr.aria-current]="activePage==='stress'?'page':null" (click)="setPage('stress')"><span class="nav-icon">ϟ</span><span>Stress Test</span><span *ngIf="stressActive" class="nav-indicator"></span></button>
  </nav>
  <div class="sidebar-spacer"></div>
  <div class="nav-section-label">APPLICATION</div>
  <nav class="nav-list" aria-label="Application navigation">
    <button type="button" class="nav-item" [class.active]="activePage==='settings'" [attr.aria-current]="activePage==='settings'?'page':null" (click)="setPage('settings')"><span class="nav-icon">⚙</span><span>Settings</span></button>
    <button type="button" class="nav-item" [class.active]="activePage==='about'" [attr.aria-current]="activePage==='about'?'page':null" (click)="setPage('about')"><span class="nav-icon">ⓘ</span><span>About</span></button>
  </nav>
  <div class="sidebar-bottom"><button type="button" class="widget-action" (click)="toggleWidget.emit()" title="Toggle desktop companion widget"><span class="nav-icon">▣</span><span>Desktop widget</span><span class="external-mark">↗</span></button></div>
</aside>
`,styles:[`:host{display:block;flex:0 0 224px;min-width:224px;height:100%;min-height:0}
.sidebar{display:flex;flex-direction:column;width:100%;height:100%;min-height:0;padding:22px 14px 14px;border-right:1px solid var(--ntk-color-border);background:var(--ntk-color-surface)}
.sidebar-brand{display:flex;align-items:center;gap:10px;min-height:48px;margin:0 8px 34px}.sidebar-brand img{width:38px;height:38px;flex:0 0 auto;object-fit:contain}
.brand-copy{display:flex;flex-direction:column;gap:3px;min-width:0}.brand-name{color:var(--ntk-color-text-primary);font-size:13px;font-weight:750;letter-spacing:.18em}.brand-caption{color:var(--ntk-color-text-muted);font-size:8px;font-weight:650;letter-spacing:.13em}
.nav-section-label{margin:0 10px 10px;color:var(--ntk-color-text-muted);font-size:9px;font-weight:700;letter-spacing:.14em}.nav-list{display:flex;flex-direction:column;gap:4px}
.nav-item,.widget-action{display:flex;align-items:center;gap:12px;width:100%;min-height:42px;padding:0 11px;border:1px solid transparent;border-radius:var(--ntk-radius-md);background:transparent;color:var(--ntk-color-text-secondary);font:inherit;font-size:12px;font-weight:550;text-align:left;cursor:pointer;transition:background var(--ntk-duration-fast),color var(--ntk-duration-fast),border-color var(--ntk-duration-fast)}
.nav-icon{width:18px;flex:0 0 18px;text-align:center;font-size:18px;line-height:1;color:currentColor}.nav-item:hover,.widget-action:hover{background:var(--ntk-color-surface-raised);color:var(--ntk-color-text-primary)}.nav-item.active{border-color:rgb(59 130 246 / 20%);background:var(--ntk-color-accent-soft);color:var(--ntk-color-accent-hover);font-weight:650}.nav-indicator{width:7px;height:7px;margin-left:auto;border-radius:50%;background:var(--ntk-color-warning)}
.sidebar-spacer{flex:1;min-height:28px}.sidebar-bottom{margin-top:18px;padding-top:12px;border-top:1px solid var(--ntk-color-border)}.widget-action{min-height:40px;font-size:11px}.external-mark{margin-left:auto;color:var(--ntk-color-text-muted)}.sidebar button:focus-visible{outline:2px solid var(--ntk-color-focus);outline-offset:2px}
@media(max-width:850px){:host{flex-basis:68px;min-width:68px}.sidebar{align-items:center;padding:14px 7px}.sidebar-brand{justify-content:center;margin:0 0 28px}.sidebar-brand img{width:38px}.brand-copy,.nav-section-label,.nav-item>span:not(.nav-icon):not(.nav-indicator),.widget-action>span:not(.nav-icon){display:none}.nav-list{width:100%}.nav-item,.widget-action{justify-content:center;padding:0}.sidebar-bottom{width:100%}}
@media(max-height:560px){.sidebar{padding-top:12px;padding-bottom:10px}.sidebar-brand{margin-bottom:18px}.nav-item{min-height:38px}.sidebar-spacer{min-height:12px}.sidebar-bottom{margin-top:10px;padding-top:8px}}`]}
)
export class NavRailComponent{
@Input() activePage:AppPage='quick';@Input() stressActive=false;
@Output() pageChange=new EventEmitter<AppPage>();@Output() toggleWidget=new EventEmitter<void>();
setPage(page:AppPage):void{this.activePage=page;this.pageChange.emit(page)}
}
import { Component, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { invoke } from '@tauri-apps/api/core';
import { WebviewWindow, getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';

export interface WidgetSettings {
  showTemp: boolean;
  showTdp: boolean;
  showFan: boolean;
  showProfiles: boolean;
}

export interface AppSettings {
  minimizeToTray: boolean;
  startOnStartup: boolean;
  logExportSchedule: 'disabled' | '1h' | '6h' | '24h' | 'custom';
  customLogExportHours: number;
  exportOnShutdown: boolean;
  widget: WidgetSettings;
}

@Component({
  selector: 'app-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-container">
      <div class="settings-header">
        <h2 class="settings-title">System Settings</h2>
        <p class="settings-subtitle">Manage system integration, window behaviors, and desktop widget preferences.</p>
      </div>

      <div class="settings-grid">
        <!-- WINDOW & TRAY OPTIONS -->
        <section class="settings-card">
          <h3 class="card-title">
            <svg viewBox="0 0 24 24" fill="currentColor" class="card-icon">
              <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM6.16 5.1a.75.75 0 0 1 1.06 0l1.59 1.59a.75.75 0 1 1-1.06 1.06L6.16 6.16a.75.75 0 0 1 0-1.06ZM17.84 5.1a.75.75 0 0 1 0 1.06l-1.59 1.59a.75.75 0 1 1-1.06-1.06l1.59-1.59a.75.75 0 0 1 1.06 0ZM3 12a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12ZM17.25 12a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 0 1.5H18a.75.75 0 0 1-.75-.75ZM7.75 16.25a.75.75 0 0 1 .53.22l1.59 1.59a.75.75 0 1 1-1.06 1.06l-1.59-1.59a.75.75 0 0 1 .53-1.28ZM16.25 16.25a.75.75 0 0 1 1.06 0l1.59 1.59a.75.75 0 1 1-1.06 1.06l-1.59-1.59a.75.75 0 0 1 0-1.06ZM12 17.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V18a.75.75 0 0 1 .75-.75Z" />
            </svg>
            System Integration
          </h3>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Minimize to System Tray</span>
              <span class="setting-desc">Hide the main window in the system tray instead of closing or minimizing to the taskbar.</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.minimizeToTray" (change)="onSettingsChanged()">
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-divider"></div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Start NiyanTraK on OS Startup</span>
              <span class="setting-desc">Launch the application hidden in the system tray automatically when your computer starts.</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.startOnStartup" (change)="toggleAutostart()">
              <span class="switch-slider"></span>
            </label>
          </div>
        </section>

        <!-- DIAGNOSTIC LOGS OPTIONS -->
        <section class="settings-card">
          <h3 class="card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="card-icon" style="stroke-linecap: round; stroke-linejoin: round;">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            Diagnostic Logs
          </h3>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Export Debug Logs</span>
              <span class="setting-desc">Generate a debug log file in Documents/NTK folder and copy its path to your clipboard.</span>
            </div>
            <button class="btn-launch-widget" (click)="exportDebugLogs()">
              Export Now
            </button>
          </div>

          <div class="setting-divider"></div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Scheduled Auto-Export</span>
              <span class="setting-desc">Automatically export debug logs periodically. Logs will be stored in Documents/NTK/Scheduled.</span>
            </div>
            <div class="custom-select-container" (click)="$event.stopPropagation()">
              <div class="custom-select-trigger" (click)="toggleDropdown()" [class.active]="dropdownOpen">
                <span>{{ getSelectedLabel() }}</span>
                <svg class="custom-select-arrow" [class.open]="dropdownOpen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
              <div class="custom-select-dropdown" *ngIf="dropdownOpen">
                <div class="custom-select-option" 
                     *ngFor="let opt of dropdownOptions" 
                     [class.selected]="settings.logExportSchedule === opt.value"
                     (click)="selectOption(opt.value)">
                  {{ opt.label }}
                </div>
              </div>
            </div>
          </div>

          <div class="setting-item" *ngIf="settings.logExportSchedule === 'custom'">
            <div class="setting-info">
              <span class="setting-label">Custom Schedule Duration</span>
              <span class="setting-desc">Specify the interval in hours between automatic log exports.</span>
            </div>
            <div class="input-container">
              <input type="number" min="1" max="168" [(ngModel)]="settings.customLogExportHours" (change)="onCustomHoursChange()" class="settings-input-num" />
              <span class="unit-label">hours</span>
            </div>
          </div>

          <ng-container *ngIf="settings.logExportSchedule !== 'disabled'">
            <div class="setting-divider"></div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Last Scheduled Export</span>
                <span class="setting-desc">The timestamp of the most recent automatic log save.</span>
              </div>
              <span class="unit-label" style="font-weight: 600; color: #fff;">{{ lastExportTimeLabel }}</span>
            </div>
          </ng-container>

          <div class="setting-divider"></div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Export Logs on Shutdown</span>
              <span class="setting-desc">Automatically export debug logs to Documents/NTK on application close or OS shutdown.</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.exportOnShutdown" (change)="toggleExportOnShutdown()">
              <span class="switch-slider"></span>
            </label>
          </div>
        </section>

        <!-- WIDGET GLOBAL CONTROLS -->
        <section class="settings-card">
          <h3 class="card-title">
            <svg viewBox="0 0 24 24" fill="currentColor" class="card-icon">
              <path d="M12.75 3a.75.75 0 0 0-1.5 0v8.25H3a.75.75 0 0 0 0 1.5h8.25V21a.75.75 0 0 0 1.5 0v-8.25H21a.75.75 0 0 0 0-1.5h-8.25V3Z" />
            </svg>
            Desktop Companion Widget
          </h3>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Launch Floating Widget</span>
              <span class="setting-desc">Spawn or dismiss the ultra-compact, frameless desktop telemetry overlay.</span>
            </div>
            <button class="btn-launch-widget" (click)="toggleWidget()">
              {{ isWidgetRunning ? 'Dismiss Widget' : 'Launch Widget' }}
            </button>
          </div>

          <div class="setting-divider"></div>

          <h4 class="settings-section-subtitle">Customize Widget Layout</h4>
          <p class="settings-section-desc">Toggle specific rows to make the widget as slim and compact as possible.</p>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Temperature Circles</span>
              <span class="setting-desc">Show circular gauges for core CPU temp, chassis skin temp, and limits.</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.widget.showTemp" (change)="onWidgetSettingsChanged()">
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">TDP Selector Row</span>
              <span class="setting-desc">Show real-time wattage draw and 1, 2, 3, 4 points (12W to 45W).</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.widget.showTdp" (change)="onWidgetSettingsChanged()">
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Fan Speed Row</span>
              <span class="setting-desc">Show RPM speed and 1, 2, 3, 4 points (Auto to L3 cooling).</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.widget.showFan" (change)="onWidgetSettingsChanged()">
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Pinned Profiles Row</span>
              <span class="setting-desc">Show quick-action shortcut pills for all your pinned custom presets.</span>
            </div>
            <label class="switch-container">
              <input type="checkbox" [(ngModel)]="settings.widget.showProfiles" (change)="onWidgetSettingsChanged()">
              <span class="switch-slider"></span>
            </label>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-width:0;color:var(--ntk-color-text-primary)}
    .settings-container{display:flex;flex-direction:column;gap:var(--ntk-space-5);min-width:0;animation:settings-enter var(--ntk-duration-normal) var(--ntk-ease-standard)}
    @keyframes settings-enter{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
    .settings-header{display:flex;flex-direction:column;gap:6px;padding-bottom:var(--ntk-space-4);border-bottom:1px solid var(--ntk-color-border)}
    .settings-title{margin:0;color:var(--ntk-color-text-primary);font-size:var(--ntk-text-2xl);font-weight:700;letter-spacing:-.035em;line-height:1.2}
    .settings-subtitle{margin:0;color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-sm);line-height:1.55}
    .settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:var(--ntk-space-4)}
    .settings-card{display:flex;flex-direction:column;min-width:0;padding:clamp(16px,2vw,22px);border:1px solid var(--ntk-color-border);border-radius:var(--ntk-radius-lg);background:var(--ntk-color-surface);box-shadow:var(--ntk-shadow-surface)}
    .settings-card:nth-child(3){grid-column:1/-1}
    .card-title{display:flex;align-items:center;gap:10px;margin:0 0 var(--ntk-space-3);padding-bottom:var(--ntk-space-3);border-bottom:1px solid var(--ntk-color-border);color:var(--ntk-color-text-primary);font-size:var(--ntk-text-base);font-weight:650;letter-spacing:-.015em}
    .card-icon{width:18px;height:18px;flex:0 0 auto;color:var(--ntk-color-accent-hover)}
    .setting-item{display:flex;align-items:center;justify-content:space-between;gap:var(--ntk-space-4);min-width:0;padding:13px 0}
    .setting-info{display:flex;flex:1;flex-direction:column;gap:4px;min-width:0}
    .setting-label{color:var(--ntk-color-text-primary);font-size:var(--ntk-text-sm);font-weight:600;line-height:1.4}
    .setting-desc{color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-xs);line-height:1.55}
    .setting-divider{height:1px;margin:2px 0;border:0;background:var(--ntk-color-border)}
    .settings-section-subtitle{margin:var(--ntk-space-2) 0 4px;color:var(--ntk-color-accent-hover);font-size:var(--ntk-text-xs);font-weight:700;text-transform:uppercase;letter-spacing:.07em}
    .settings-section-desc{margin:0 0 var(--ntk-space-2);color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-xs);line-height:1.5}
    .btn-launch-widget{flex:0 0 auto;min-height:36px;padding:0 13px;border:1px solid rgb(59 130 246 / 32%);border-radius:var(--ntk-radius-md);background:var(--ntk-color-accent-soft);color:var(--ntk-color-accent-hover);font-size:var(--ntk-text-xs);font-weight:650;cursor:pointer;transition:background var(--ntk-duration-fast),border-color var(--ntk-duration-fast),color var(--ntk-duration-fast)}
    .btn-launch-widget:hover{border-color:var(--ntk-color-accent);background:rgb(59 130 246 / 22%);color:var(--ntk-color-text-primary)}
    .switch-container{position:relative;display:inline-flex;flex:0 0 auto;width:42px;height:24px;cursor:pointer}
    .switch-container input{position:absolute;width:1px;height:1px;margin:0;opacity:0}
    .switch-slider{position:absolute;inset:0;border:1px solid var(--ntk-color-border-strong);border-radius:var(--ntk-radius-pill);background:var(--ntk-color-surface-inset);transition:background var(--ntk-duration-fast),border-color var(--ntk-duration-fast)}
    .switch-slider:before{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--ntk-color-text-muted);content:"";transition:transform var(--ntk-duration-fast),background var(--ntk-duration-fast)}
    .switch-container input:checked+.switch-slider{border-color:var(--ntk-color-accent);background:var(--ntk-color-accent-soft)}
    .switch-container input:checked+.switch-slider:before{transform:translateX(18px);background:var(--ntk-color-accent-hover)}
    .switch-container input:focus-visible+.switch-slider{outline:2px solid var(--ntk-color-focus);outline-offset:3px}
    .custom-select-container{position:relative;z-index:1;flex:0 0 auto;width:min(190px,42%);user-select:none}
    .custom-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:38px;padding:0 11px;border:1px solid var(--ntk-color-border-strong);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-inset);color:var(--ntk-color-text-primary);font-size:var(--ntk-text-xs);font-weight:600;cursor:pointer;transition:border-color var(--ntk-duration-fast),background var(--ntk-duration-fast)}
    .custom-select-trigger:hover,.custom-select-trigger.active{border-color:var(--ntk-color-accent);background:var(--ntk-color-surface-raised)}
    .custom-select-arrow{width:15px;height:15px;flex:0 0 auto;color:var(--ntk-color-text-secondary);transition:transform var(--ntk-duration-fast),color var(--ntk-duration-fast)}
    .custom-select-arrow.open{transform:rotate(180deg);color:var(--ntk-color-accent-hover)}
    .custom-select-dropdown{position:absolute;top:calc(100% + 6px);right:0;left:0;z-index:20;padding:5px;border:1px solid var(--ntk-color-border-strong);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-overlay);box-shadow:var(--ntk-shadow-raised);animation:settings-dropdown-in var(--ntk-duration-fast) var(--ntk-ease-standard)}
    @keyframes settings-dropdown-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
    .custom-select-option{padding:9px 10px;border-radius:var(--ntk-radius-sm);color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-xs);cursor:pointer;transition:background var(--ntk-duration-fast),color var(--ntk-duration-fast)}
    .custom-select-option:hover{background:var(--ntk-color-accent-soft);color:var(--ntk-color-text-primary)}
    .custom-select-option.selected{background:var(--ntk-color-accent-soft);color:var(--ntk-color-accent-hover);font-weight:650}
    .input-container{display:flex;align-items:center;gap:8px;flex:0 0 auto;padding:3px 10px;border:1px solid var(--ntk-color-border-strong);border-radius:var(--ntk-radius-md);background:var(--ntk-color-surface-inset);transition:border-color var(--ntk-duration-fast),box-shadow var(--ntk-duration-fast)}
    .input-container:focus-within{border-color:var(--ntk-color-accent);box-shadow:0 0 0 3px var(--ntk-color-accent-soft)}
    .settings-input-num{width:56px;padding:5px 2px;border:0;outline:0;background:transparent;color:var(--ntk-color-accent-hover);font-family:var(--ntk-font-mono);font-size:var(--ntk-text-sm);font-weight:700;text-align:center;font-variant-numeric:tabular-nums}
    .settings-input-num::-webkit-outer-spin-button,.settings-input-num::-webkit-inner-spin-button{margin:0;-webkit-appearance:none}
    .settings-input-num[type=number]{-moz-appearance:textfield}
    .unit-label{color:var(--ntk-color-text-secondary);font-size:var(--ntk-text-xs);font-weight:600;white-space:nowrap}
    .settings-card button:focus-visible,.settings-card input:focus-visible,.custom-select-trigger:focus-visible{outline:2px solid var(--ntk-color-focus);outline-offset:3px}
    @media(max-width:900px){.settings-grid{grid-template-columns:minmax(0,1fr)}.settings-card:nth-child(3){grid-column:auto}}
    @media(max-width:560px){.settings-container{gap:var(--ntk-space-4)}.settings-title{font-size:var(--ntk-text-xl)}.settings-card{padding:14px}.setting-item{align-items:flex-start;gap:12px}.setting-info{padding-top:2px}.custom-select-container{width:46%;min-width:120px}.btn-launch-widget{max-width:46%;white-space:normal}.unit-label[style]{max-width:48%;text-align:right;overflow-wrap:anywhere}}
    @media(prefers-reduced-motion:reduce){.settings-container,.settings-card *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
`]
})
export class SettingsPanelComponent implements OnInit {
  @Output() showToast = new EventEmitter<{ message: string; type: 'success' | 'error' | 'info' }>();

  settings: AppSettings = {
    minimizeToTray: false,
    startOnStartup: false,
    logExportSchedule: 'disabled',
    customLogExportHours: 1,
    exportOnShutdown: false,
    widget: {
      showTemp: true,
      showTdp: true,
      showFan: true,
      showProfiles: true
    }
  };

  isWidgetRunning = false;
  lastExportTimeLabel = 'Never';

  // Serialize read-merge-write operations so rapid setting changes cannot
  // overwrite one another with stale configuration snapshots.
  private settingsSaveQueue: Promise<void> = Promise.resolve();

  dropdownOpen = false;
  dropdownOptions: { value: AppSettings['logExportSchedule']; label: string }[] = [
    { value: 'disabled', label: 'Disabled' },
    { value: '1h', label: 'Every 1 Hour' },
    { value: '6h', label: 'Every 6 Hours' },
    { value: '24h', label: 'Every 24 Hours' },
    { value: 'custom', label: 'Custom Hours' }
  ];

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  selectOption(value: AppSettings['logExportSchedule']) {
    this.settings.logExportSchedule = value;
    this.dropdownOpen = false;
    this.onLogScheduleChange();
  }

  getSelectedLabel(): string {
    const found = this.dropdownOptions.find(opt => opt.value === this.settings.logExportSchedule);
    return found ? found.label : 'Disabled';
  }

  @HostListener('document:click')
  onDocumentClick() {
    this.dropdownOpen = false;
  }

  async ngOnInit() {
    await this.loadSettings();
    this.checkWidgetStatus();
    this.updateLastExportTimeLabel();
    
    // Sync autostart status with OS registry
    try {
      this.settings.startOnStartup = await invoke<boolean>('get_autostart');
    } catch (e) {
      console.error('Failed to get autostart status from OS', e);
    }

    // Listen to manual or scheduled export refresh times
    window.addEventListener('refresh_last_export_time', () => {
      this.updateLastExportTimeLabel();
    });
    
    // Listen to layout changes in real-time (e.g. when widget panels are hidden)
    try {
      const win = getCurrentWebviewWindow();
      await win.listen<WidgetSettings>('layout_changed', (event) => {
        this.settings.widget = event.payload;
      });
    } catch (e) {
      console.error('Failed to listen to layout_changed in settings panel', e);
    }
  }

  async loadSettings() {
    try {
      const config = await invoke<AppSettings>('get_app_config');
      if (config) {
        // Map widget config fields if present
        this.settings.minimizeToTray = config.minimizeToTray ?? false;
        this.settings.startOnStartup = config.startOnStartup ?? false;
        this.settings.logExportSchedule = config.logExportSchedule ?? 'disabled';
        this.settings.customLogExportHours = config.customLogExportHours ?? 1;
        this.settings.exportOnShutdown = config.exportOnShutdown ?? false;
        if (config.widget) {
          this.settings.widget = {
            showTemp: config.widget.showTemp ?? true,
            showTdp: config.widget.showTdp ?? true,
            showFan: config.widget.showFan ?? true,
            showProfiles: config.widget.showProfiles ?? true
          };
        }
      }
    } catch (e) {
      console.error('Failed to load settings from backend', e);
    }
  }

  async saveSettings(): Promise<void> {
    const saveOperation = this.settingsSaveQueue.then(async () => {
      // Read the latest backend config at execution time, then merge only the
      // settings owned by this panel to preserve unrelated application config.
      const currentConfig = await invoke<any>('get_app_config');
      const mergedConfig = {
        ...currentConfig,
        minimizeToTray: this.settings.minimizeToTray,
        startOnStartup: this.settings.startOnStartup,
        logExportSchedule: this.settings.logExportSchedule,
        customLogExportHours: this.settings.customLogExportHours,
        exportOnShutdown: this.settings.exportOnShutdown,
        widget: {
          showTemp: this.settings.widget.showTemp,
          showTdp: this.settings.widget.showTdp,
          showFan: this.settings.widget.showFan,
          showProfiles: this.settings.widget.showProfiles
        }
      };
      await invoke('save_app_config', { config: mergedConfig });
    });

    // Keep the queue usable after a failed save while still propagating this
    // operation's rejection to its caller.
    this.settingsSaveQueue = saveOperation.catch(() => undefined);
    await saveOperation;
  }

  async onSettingsChanged(): Promise<void> {
    try {
      await this.saveSettings();
    } catch (error) {
      console.error('Failed to persist settings', error);
      this.showToast.emit({ message: `Failed to save settings: ${error}`, type: 'error' });
    }
  }

  async onWidgetSettingsChanged(): Promise<void> {
    try {
      await this.saveSettings();
    } catch (error) {
      console.error('Failed to persist widget settings', error);
      this.showToast.emit({ message: `Failed to save widget settings: ${error}`, type: 'error' });
      return;
    }

    try {
      await this.updateWidgetLayout();
    } catch (error) {
      console.error('Widget settings were saved, but the running widget could not be refreshed', error);
      this.showToast.emit({
        message: 'Settings saved, but the widget could not be refreshed.',
        type: 'error'
      });
    }
  }

  async toggleAutostart(): Promise<void> {
    const requestedValue = this.settings.startOnStartup;
    try {
      await invoke('set_autostart', { enabled: requestedValue });
      await this.saveSettings();
      this.showToast.emit({
        message: requestedValue ? 'Autostart enabled!' : 'Autostart disabled!',
        type: 'success'
      });
    } catch (error) {
      // Keep the UI and OS setting aligned if either operation fails.
      this.settings.startOnStartup = !requestedValue;
      try {
        await invoke('set_autostart', { enabled: !requestedValue });
        await this.saveSettings();
      } catch (rollbackError) {
        console.error('Failed to restore autostart settings', rollbackError);
      }
      this.showToast.emit({ message: 'Failed to update autostart: ' + error, type: 'error' });
    }
  }

  getFormattedTimestamp(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  }

  async exportDebugLogs() {
    try {
      this.showToast.emit({ message: 'Exporting debug logs...', type: 'info' });
      const timestampStr = this.getFormattedTimestamp();
      const path = await invoke<string>('export_debug_logs', { isScheduled: false, timestamp: timestampStr });
      
      try {
        await navigator.clipboard.writeText(path);
        this.showToast.emit({ message: `Logs exported & path copied to clipboard: ${path}`, type: 'success' });
      } catch (err) {
        this.showToast.emit({ message: `Logs successfully exported to ${path}`, type: 'success' });
      }
    } catch (e) {
      this.showToast.emit({ message: 'Failed to export debug logs: ' + e, type: 'error' });
    }
  }

  async onLogScheduleChange(): Promise<void> {
    try {
      await this.saveSettings();
      window.dispatchEvent(new Event('sync_log_schedule'));
      this.showToast.emit({ message: 'Scheduled log export updated!', type: 'success' });
    } catch (error) {
      this.showToast.emit({ message: 'Failed to save log export schedule: ' + error, type: 'error' });
    }
  }

  async onCustomHoursChange(): Promise<void> {
    try {
      await this.saveSettings();
      window.dispatchEvent(new Event('sync_log_schedule'));
      this.showToast.emit({ message: 'Schedule custom interval updated!', type: 'success' });
    } catch (error) {
      this.showToast.emit({ message: 'Failed to save custom export interval: ' + error, type: 'error' });
    }
  }

  async toggleExportOnShutdown(): Promise<void> {
    const requestedValue = this.settings.exportOnShutdown;
    try {
      await this.saveSettings();
      await invoke('set_export_on_shutdown', { enabled: requestedValue });
      this.showToast.emit({
        message: requestedValue ? 'Export on shutdown enabled!' : 'Export on shutdown disabled!',
        type: 'success'
      });
    } catch (error) {
      this.settings.exportOnShutdown = !requestedValue;
      try {
        await this.saveSettings();
      } catch (rollbackError) {
        console.error('Failed to persist shutdown setting rollback', rollbackError);
      }
      this.showToast.emit({ message: 'Failed to sync shutdown setting: ' + error, type: 'error' });
    }
  }

  updateLastExportTimeLabel() {
    const val = localStorage.getItem('last_scheduled_export_time');
    if (val) {
      const ts = parseInt(val, 10);
      if (!isNaN(ts) && ts > 0) {
        this.lastExportTimeLabel = new Date(ts).toLocaleString();
        return;
      }
    }
    this.lastExportTimeLabel = 'Never';
  }

  async checkWidgetStatus() {
    try {
      const widgetWin = await WebviewWindow.getByLabel('widget');
      this.isWidgetRunning = widgetWin !== null;
    } catch (e) {
      this.isWidgetRunning = false;
    }
  }

  async toggleWidget() {
    try {
      const label = 'widget';
      const widgetWin = await WebviewWindow.getByLabel(label);
      if (widgetWin) {
        await widgetWin.close();
        this.isWidgetRunning = false;
      } else {
        // Calculate initial height based on enabled panels
        const height = this.calculateWidgetHeight();
        const isDev = window.location.port !== '';
        const url = isDev ? '?window=widget' : 'index.html?window=widget';
        await new WebviewWindow(label, {
          url: url,
          width: 210,
          height: height,
          decorations: false,
          alwaysOnTop: true,
          resizable: false,
          transparent: true,
          skipTaskbar: true
        });
        this.isWidgetRunning = true;
      }
    } catch (e) {
      console.error('Failed to toggle widget window', e);
    }
  }

  calculateWidgetHeight(): number {
    let height = 32; // Header
    if (this.settings.widget.showTemp) height += 48;
    if (this.settings.widget.showTdp) height += 36;
    if (this.settings.widget.showFan) height += 36;
    if (this.settings.widget.showProfiles) height += 36;
    return height;
  }

  async updateWidgetLayout() {
    // Notify the widget window if it is running to adjust its height
    try {
      const widgetWin = await WebviewWindow.getByLabel('widget');
      if (widgetWin) {
        // Emit layout change event
        await widgetWin.emit('layout_changed', this.settings.widget);
      }
    } catch (e) {
      console.error('Failed to notify widget layout change', e);
      throw e;
    }
  }
}

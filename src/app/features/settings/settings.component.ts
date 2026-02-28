import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  activeTab: 'profile' | 'security' | 'notifications' = 'profile';

  setTab(tab: 'profile' | 'security' | 'notifications') {
    this.activeTab = tab;
  }

  saveSettings() {
    // Just a dummy save action
    alert('Settings saved successfully!');
  }
}

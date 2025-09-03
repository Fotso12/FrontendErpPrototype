import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Types de notification disponibles
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Composant modal de notification pour afficher les messages de succès, erreur, etc.
 */
@Component({
  selector: 'app-notification-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-overlay" *ngIf="isOpen" (click)="onOverlayClick($event)">
      <div class="notification-content" [class]="type">
        <div class="notification-icon">
          <span *ngIf="type === 'success'">✅</span>
          <span *ngIf="type === 'error'">❌</span>
          <span *ngIf="type === 'warning'">⚠️</span>
          <span *ngIf="type === 'info'">ℹ️</span>
        </div>
        
        <div class="notification-body">
          <h3>{{ title }}</h3>
          <p>{{ message }}</p>
        </div>
        
        <button class="notification-close" (click)="onClose()">×</button>
      </div>
    </div>
  `,
  styles: [`
    .notification-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .notification-content {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      width: 90%;
      max-width: 400px;
      display: flex;
      align-items: center;
      padding: 20px;
      position: relative;
    }

    .notification-content.success {
      border-left: 4px solid #10b981;
    }

    .notification-content.error {
      border-left: 4px solid #ef4444;
    }

    .notification-content.warning {
      border-left: 4px solid #f59e0b;
    }

    .notification-content.info {
      border-left: 4px solid #3b82f6;
    }

    .notification-icon {
      font-size: 1.5rem;
      margin-right: 16px;
      flex-shrink: 0;
    }

    .notification-body {
      flex: 1;
    }

    .notification-body h3 {
      margin: 0 0 8px 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
    }

    .notification-body p {
      margin: 0;
      color: #6b7280;
      line-height: 1.5;
    }

    .notification-close {
      background: none;
      border: none;
      font-size: 1.25rem;
      cursor: pointer;
      color: #9ca3af;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .notification-close:hover {
      background-color: #f3f4f6;
      color: #374151;
    }
  `]
})
export class NotificationModalComponent {
  @Input() isOpen = false;
  @Input() type: NotificationType = 'info';
  @Input() title = 'Notification';
  @Input() message = '';
  @Input() autoClose = true;
  @Input() autoCloseDelay = 3000; // 3 secondes par défaut

  @Output() close = new EventEmitter<void>();

  private autoCloseTimer?: number;

  /**
   * Gère l'ouverture du modal avec auto-fermeture si activée
   */
  ngOnChanges(): void {
    if (this.isOpen && this.autoClose) {
      this.startAutoCloseTimer();
    } else {
      this.clearAutoCloseTimer();
    }
  }

  /**
   * Démarre le timer d'auto-fermeture
   */
  private startAutoCloseTimer(): void {
    this.clearAutoCloseTimer();
    this.autoCloseTimer = window.setTimeout(() => {
      this.onClose();
    }, this.autoCloseDelay);
  }

  /**
   * Nettoie le timer d'auto-fermeture
   */
  private clearAutoCloseTimer(): void {
    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = undefined;
    }
  }

  /**
   * Gère la fermeture du modal
   */
  onClose(): void {
    this.clearAutoCloseTimer();
    this.close.emit();
  }

  /**
   * Gère le clic sur l'overlay
   */
  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  /**
   * Nettoie les timers lors de la destruction du composant
   */
  ngOnDestroy(): void {
    this.clearAutoCloseTimer();
  }
} 
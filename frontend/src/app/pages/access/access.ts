import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-access-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="access-dialog">
      <h2>Zugangsschlüssel eingeben</h2>
      <p class="info">Bitte gib den Zugangsschlüssel ein, um fortzufahren.</p>

      <input [(ngModel)]="accessKey" type="password" placeholder="Zugangsschlüssel" class="access-input"/>

      <div class="dialog-buttons">
        <button class="btn btn-primary" (click)="checkKey()">Bestätigen</button>
        <button class="btn btn-secondary" (click)="close()">Abbrechen</button>
      </div>

      <p *ngIf="error" class="error">{{ error }}</p>
    </div>
  `,
  styles: [`
    .access-dialog {
      background: rgba(255, 255, 255, 0.95); /* leicht transparent */
      backdrop-filter: blur(5px);
      border-radius: 12px;
      padding: 30px;
      width: 350px;
      max-width: 90%;
      box-shadow: 0 15px 40px rgba(0,0,0,0.3);
      text-align: center;
    }

    h2 { color: #333; margin-bottom: 10px; }
    .info { font-size: 0.9rem; margin-bottom: 15px; }
    .access-input {
      width: 100%;
      padding: 10px;
      margin-bottom: 15px;
      border-radius: 6px;
      border: 1px solid #ccc;
      font-size: 1rem;
    }

    .dialog-buttons {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
    }

    .error { color: red; margin-top: 10px; font-size: 0.85rem; }
  `]
})
export class access {
  accessKey = '';
  error = '';

  private validKey = 'HTW2025';

  constructor(private dialogRef: MatDialogRef<access>) {}

  checkKey() {
    if (this.accessKey === this.validKey) {
      this.dialogRef.close(true);
    } else {
      this.error = 'Falscher Zugangsschlüssel!';
    }
  }

  close() {
    this.dialogRef.close(false);
  }
}

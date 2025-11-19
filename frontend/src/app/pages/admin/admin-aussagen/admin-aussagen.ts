import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-aussagen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-aussagen.html',
  styleUrls: ['./admin-aussagen.scss']
})
export class AdminAussagenComponent {
  // Dummy-Daten für die Aussagen
  aussagen: string[] = [
    'Die Digitalisierung der Verwaltung muss beschleunigt werden.',
    'Der öffentliche Nahverkehr sollte kostenlos sein.',
    'Die Studiengebühren für internationale Studierende sollen abgeschafft werden.',
    'Mehr Investitionen in erneuerbare Energien sind notwendig.'
  ];

  // Zustand für das Hinzufügen einer neuen Aussage
  isAdding: boolean = false;
  newAussage: string = '';

  // Zustand für den Löschmodus
  isDeleting: boolean = false;

  // Zustand für das Bestätigungsmodal
  showConfirmDelete: boolean = false;
  itemToDelete: string | null = null;

  // Funktion zum Starten des Hinzufügens
  startAdding(): void {
    this.isAdding = true;
    this.isDeleting = false; // Hinzufügen schließt Löschen-Modus
    this.itemToDelete = null;
    this.newAussage = ''; // Eingabefeld leeren
  }

  // Funktion zum Speichern der neuen Aussage
  saveAussage(): void {
    if (this.newAussage.trim()) {
      this.aussagen.push(this.newAussage.trim());
      this.cancelAdding();
    }
  }

  // Funktion zum Abbrechen des Hinzufügens
  cancelAdding(): void {
    this.isAdding = false;
    this.newAussage = '';
  }

  // Funktion zum Starten des Löschvorgangs (X-Button)
  startDeleting(): void {
    this.isDeleting = true;
    this.isAdding = false; // Löschen schließt Hinzufügen-Modus
    this.newAussage = '';
  }

  // Funktion zum Abbrechen des Löschvorgangs
  cancelDeleting(): void {
    this.isDeleting = false;
    this.itemToDelete = null;
    this.cancelDeleteModal(); // Stelle sicher, dass das Modal geschlossen wird
  }

  // ➤ NEU: Funktion zum Öffnen des Bestätigungsfensters
  confirmDelete(aussage: string): void {
    this.itemToDelete = aussage;
    this.showConfirmDelete = true;
  }

  // ➤ NEU: Funktion zum endgültigen Löschen nach Bestätigung
  deleteConfirmed(): void {
    if (this.itemToDelete !== null) {
      this.deleteAussageDirectly(this.itemToDelete);
      this.cancelDeleteModal();
    }
  }

  // ➤ NEU: Funktion zum Schließen des Modals
  cancelDeleteModal(): void {
    this.showConfirmDelete = false;
    this.itemToDelete = null;
  }

  // ➤ Umbenannte Methode: Löscht die Aussage direkt
  deleteAussageDirectly(aussage: string): void {
    const index = this.aussagen.indexOf(aussage);
    if (index > -1) {
      this.aussagen.splice(index, 1);
    }
    // Wenn alle Aussagen gelöscht wurden, den Löschmodus beenden
    if (this.aussagen.length === 0) {
      this.isDeleting = false;
    }
  }

  // ➤ Alte Methode umbenennen, dass sie nur das Modal öffnet
  deleteAussage(aussage: string): void {
    this.confirmDelete(aussage);
  }

  constructor(private themeService: ThemeToggle, private auth: AuthService) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

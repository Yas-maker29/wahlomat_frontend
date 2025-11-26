import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';
import { AuthService } from '../../../services/auth.service';
import { Aussage, AussageService } from '../../../services/aussage.service'; // Importieret den neuen Service und das Interface

@Component({
  selector: 'app-admin-aussagen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-aussagen.html',
  styleUrls: ['./admin-aussagen.scss']
})
export class AdminAussagen implements OnInit { // Implementiere OnInit fuer das automatische Laden der Daten beim Start

  // Die Liste speichert alle Aussagen als Array von Objekten mit ID und Inhalt (vom Typ Aussage[])
  aussagen: Aussage[] = [];

  // Zustand steuert, ob der Benutzer gerade eine neue Aussage hinzufuegen moechte.
  isAdding: boolean = false;

  // Diese Variable speichert den Text, den der Benutzer gerade in das Eingabefeld eintippt.
  newAussage: string = '';

  // Dieser Zustand aktiviert den Loeschmodus: Zeigt neben jeder Aussage einen Loesch-Button an.
  isDeleting: boolean = false;

  // Dieser Zustand steuert, ob das Bestaetigungsmodal angezeigt wird.
  showConfirmDelete: boolean = false;

  // Speichert die Aussage, die geloescht werden soll. Da Aussagen nun Objekte sind, ist der Typ Aussage | null.
  itemToDelete: Aussage | null = null;

  // Der Konstruktor injiziert die benoetigten Services:
  // - ThemeToggle: fuer das Umschalten zwischen Hell- und Dunkelmodus
  // - AuthService: um die Admin-ID zu erhalten
  // - AussageService: um mit dem Backend zu kommunizieren
  constructor(
    private router: Router,
    private themeService: ThemeToggle,
    private auth: AuthService,
    private aussageService: AussageService // Injiziere den neuen AussageService
  ) {}

  // Wird automatisch aufgerufen, sobald die Komponente initialisiert wird
  // Startet das Laden der Aussagen aus dem Backend
  ngOnInit(): void {
    this.holeAussagen();
  }

  // Fordert alle Aussagen vom Backend an (HTTP GET /api/aussagen)
  // Aktualisiert die lokale Liste mit den empfangenen Daten
  holeAussagen(): void {
    this.aussageService.holeAlleAussagen().subscribe({
      next: (data) => {
        this.aussagen = data;
      },
      error: (err) => {
        console.error('Fehler beim Laden der Aussagen:', err);
        // Hier koennte eine Fehlermeldung im Frontend angezeigt werden
      }
    });
  }

  // Startet den Hinzufuege-Modus
  // Schaltet den Loeschmodus aus und bereitet das Eingabefeld vor
  startAdding(): void {
    this.isAdding = true;
    this.isDeleting = false;
    this.itemToDelete = null;
    this.newAussage = '';
  }

  // Speichert die neue Aussage im Backend (HTTP POST /api/admins/{adminId}/aussagen)
  // Nutzt die Admin-ID aus dem AuthService zur Identifikation
  // Fuegt die vom Backend bestaetigte Aussage (mit ID) zur lokalen Liste hinzu
  saveAussage(): void {
    if (this.newAussage.trim()) {
      const adminId = this.auth.getId(); // Holt die Admin-ID aus dem AuthService
      if (!adminId) {
        console.error('Admin ID fehlt. Kann Aussage nicht speichern.');
        return;
      }

      this.aussageService.erstelleAussage(adminId, this.newAussage.trim()).subscribe({
        next: (neueAussage) => {
          // Fuegt die vom Backend zurueckgegebene Aussage (mit ID) zur Liste hinzu
          this.aussagen.push(neueAussage);
          this.cancelAdding();
        },
        error: (err) => {
          console.error('Fehler beim Speichern der Aussage:', err);
          // Hier koennte eine Fehlermeldung im Frontend angezeigt werden
        }
      });
    }
  }

  // Bricht den Hinzufuege-Modus ab und leert das Eingabefeld
  cancelAdding(): void {
    this.isAdding = false;
    this.newAussage = '';
  }

  // Aktiviert den Loeschmodus
  // Deaktiviert gleichzeitig den Hinzufuege-Modus
  startDeleting(): void {
    this.isDeleting = true;
    this.isAdding = false;
    this.newAussage = '';
  }

  // Schliesst den Loeschmodus
  // Zuruecksetzen aller Loesch-bezogenen Zustandsvariablen
  cancelDeleting(): void {
    this.isDeleting = false;
    this.itemToDelete = null;
    this.cancelDeleteModal();
  }

  // Markiert eine Aussage fuer das Loeschen und oeffnet das Bestaetigungsmodal
  confirmDelete(aussage: Aussage): void {
    this.itemToDelete = aussage;
    this.showConfirmDelete = true;
  }

  // Fuehrt die endgueltige Loeschung durch, nachdem der Benutzer bestaetigt hat
  deleteConfirmed(): void {
    if (this.itemToDelete) {
      this.loescheAussageDirectly(this.itemToDelete);
      this.cancelDeleteModal();
    }
  }

  // Schliesst das Bestaetigungsmodal, ohne zu loeschen
  cancelDeleteModal(): void {
    this.showConfirmDelete = false;
    this.itemToDelete = null;
  }

  // Fuehrt die HTTP-Anfrage zum Loeschen an das Backend durch (DELETE /api/aussagen/{id})
  // Entfernt die Aussage lokal erst nach erfolgreicher Antwort des Servers
  loescheAussageDirectly(aussage: Aussage): void {
    this.aussageService.loescheAussage(aussage.id).subscribe({
      next: () => {
        // Entfernt die Aussage aus der lokalen Liste nach erfolgreicher Loeschung im Backend
        this.aussagen = this.aussagen.filter(a => a.id !== aussage.id);

        // Wenn alle Aussagen geloescht wurden, den Loeschmodus beenden
        if (this.aussagen.length === 0) {
          this.isDeleting = false;
        }
      },
      error: (err) => {
        console.error('Fehler beim Loeschen der Aussage:', err);
        // Hier koennte eine Fehlermeldung im Frontend angezeigt werden
      }
    });
  }

  // Wrapper-Funktion, die vom HTML-Template aufgerufen wird (z.B. beim Klick auf "Loeschen")
  // Leitet die Anfrage an die confirmDelete-Methode weiter
  deleteAussage(aussage: Aussage): void {
    this.confirmDelete(aussage);
  }

  // Ruft den ThemeToggle-Service auf, um zwischen Hell- und Dunkelmodus zu wechseln
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  // Methode zum Ausloggen des Admins
  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

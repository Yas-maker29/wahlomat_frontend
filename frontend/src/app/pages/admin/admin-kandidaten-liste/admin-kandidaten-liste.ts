import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminKandidatenService, KandidatListenDto } from '../../../services/admin-kandidaten.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-kandidaten-liste',
  templateUrl: './admin-kandidaten-liste.html',
  styleUrls: ['./admin-kandidaten-liste.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class AdminKandidatenListe implements OnInit {
  // Vollstaendige Liste aller Kandidaten vom Server
  alleKandidaten: KandidatListenDto[] = [];
  // Aktuell angezeigte, ggf. gefilterte Liste
  gefilterteKandidaten: KandidatListenDto[] = [];
  // Suchbegriff aus dem Eingabefeld
  suchbegriff: string = '';

  constructor(
    private adminService: AdminKandidatenService,
    private router: Router
  ) {}

  // Wird beim Initialisieren der Komponente aufgerufen
  ngOnInit(): void {
    this.adminService.getAllKandidaten().subscribe(kandidaten => {
      this.alleKandidaten = kandidaten;
      this.gefilterteKandidaten = kandidaten; // Zu Beginn alle anzeigen
    });
  }

  // Filtert die Kandidatenliste basierend auf dem Suchbegriff
  suche(): void {
    const suchtext = this.suchbegriff.trim().toLowerCase();

    // Wenn kein Suchtext vorhanden ist, zeige alle Kandidaten
    if (!suchtext) {
      this.gefilterteKandidaten = this.alleKandidaten;
      return;
    }

    // Filtere nach Vorname, Nachname oder Matrikelnummer (falls vorhanden)
    this.gefilterteKandidaten = this.alleKandidaten.filter(k =>
      (k.vorname?.toLowerCase().includes(suchtext) ?? false) ||
      (k.nachname?.toLowerCase().includes(suchtext) ?? false) ||
      (k.matrikelnummer?.toLowerCase().includes(suchtext) ?? false)
    );
  }

  // Leitet zur Profilseite des ausgewaehlten Kandidaten weiter
  goToProfil(id: string): void {
    this.router.navigate(['/admin/kandidaten', id]);
  }
}

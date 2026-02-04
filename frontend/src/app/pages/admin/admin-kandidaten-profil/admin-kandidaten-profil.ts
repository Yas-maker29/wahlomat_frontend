import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';
import { AdminKandidatenService, KandidatenProfilDto } from '../../../services/admin-kandidaten.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-kandidatenprofil',
  templateUrl: './admin-kandidaten-profil.html',
  styleUrls: ['./admin-kandidaten-profil.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class AdminKandidatenProfil implements OnInit {
  // Enthaelt die Profildaten des Kandidaten oder null, falls nicht geladen
  profil: KandidatenProfilDto | null = null;
  // ID des Kandidaten aus der URL
  kandidatId!: string;
  // Zeigt an, ob gerade Daten geladen werden
  laden = true;
  // Enthaelt eine Fehlermeldung, falls beim Laden etwas schiefgelaufen ist
  fehler: string | null = null;

  // Modal-Zustand: Sichtbarkeit und ausgewaehlte Aktion
  zeigeModal = false;
  aktion: 'freitext' | 'kandidat' | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminKandidatenService
  ) {}

  // Wird beim Initialisieren der Komponente aufgerufen
  ngOnInit(): void {
    // Extrahiere die Kandidaten-ID aus der URL
    this.kandidatId = this.route.snapshot.paramMap.get('id')!;
    // Lade das zugehörige Profil
    this.ladeProfil();
  }

  // Ruft das Profil des Kandidaten vom Server ab
  ladeProfil(): void {
    this.laden = true;
    this.fehler = null;


    this.adminService.getKandidatProfil(this.kandidatId).subscribe({
      next: (profil) => {
        this.profil = profil;
        this.laden = false;
      },
      error: (err) => {
        this.laden = false;
        this.fehler = 'Profil konnte nicht geladen werden. Moeglicherweise existiert der Kandidat nicht.';
        console.error('Fehler beim Laden des Profils:', err);
      }
    });
  }

  // Navigiert zurück zur Kandidatenliste (Kandidaten verwalten)
  zurueckZurListe(): void {
    this.router.navigate(['/admin/kandidaten']);
  }

  // Loescht den gesamten Kandidaten und leitet zur Kandidatenliste zurück
  loescheKandidaten(): void {
    this.adminService.deleteKandidat(this.kandidatId).subscribe({
      next: () => {
        this.router.navigate(['/admin/kandidaten']);
      },
      error: (err) => {
        this.fehler = 'Fehler beim Loeschen des Kandidaten.';
        console.error('Loeschen fehlgeschlagen:', err);
      }
    });
  }

  // Entfernt nur den Freitext des Kandidaten (nicht den gesamten Eintrag)
  loescheFreitext(): void {
    this.adminService.deleteFreitext(this.kandidatId).subscribe({
      next: () => {
        // Aktualisiere die lokale Ansicht: Freitext auf null setzen
        if (this.profil) {
          this.profil.text = null;
        }
      },
      error: (err) => {
        this.fehler = 'Fehler beim Loeschen des Freitexts.';
        console.error('Freitext loeschen fehlgeschlagen:', err);
      }
    });
  }

  // Oeffnet das Bestätigungsmodal für eine bestimmte Aktion
  oeffneModal(typ: 'freitext' | 'kandidat'): void {
    this.aktion = typ;
    this.zeigeModal = true;
  }

  // Schliesst das Modal ohne Aktion durchzuführen
  schliesseModal(): void {
    this.zeigeModal = false;
    this.aktion = null;
  }

  // Führt die ausgewählte Aktion aus und schliesst danach das Modal
  bestaetigeAktion(): void {
    if (this.aktion === 'freitext') {
      this.loescheFreitext();
    } else if (this.aktion === 'kandidat') {
      this.loescheKandidaten();
    }
    this.schliesseModal();
  }
}

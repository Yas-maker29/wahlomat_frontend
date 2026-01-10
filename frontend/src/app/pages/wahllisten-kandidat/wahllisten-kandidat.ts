import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../services/auth.service';
import { WahllistenKandidatService, WahllisteDto } from '../../services/wahllisten-kandidat.service';

@Component({
  selector: 'app-wahllisten-kandidat',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wahllisten-kandidat.html',
  styleUrls: ['./wahllisten-kandidat.scss']
})
export class WahllistenKandidatComponent implements OnInit {
  loading = true;
  errorMsg = '';

  wahllisten: WahllisteDto[] = [];
  joined = new Set<string>(); // IDs der Wahllisten, wo Kandidat drin ist

  constructor(
    private auth: AuthService,
    private service: WahllistenKandidatService
  ) {}

  ngOnInit(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) {
      this.loading = false;
      this.errorMsg = 'Nicht eingeloggt: Kandidaten-ID fehlt.';
      return;
    }

    // 1) alle Wahllisten laden
    this.service.getAlleWahllisten().subscribe({
      next: (listen) => {
        this.wahllisten = listen ?? [];

        // 2) meine Zuordnungen laden (falls Endpoint schon existiert)
        this.service.getMeineWahllistenIds(kandidatId, this.wahllisten).subscribe({
          next: (ids) => {
            (ids ?? []).forEach(id => this.joined.add(id));
            this.loading = false;
          },
          error: () => {
            // Backend evtl. noch nicht da -> Seite soll trotzdem nutzbar sein
            this.loading = false;
          }
        });
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Fehler beim Laden der Wahllisten.';
      }
    });
  }

  istEingetragen(wahllisteId: string): boolean {
    return this.joined.has(wahllisteId);
  }

  hinzufuegen(w: WahllisteDto): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.errorMsg = '';

    this.service.beitreten(kandidatId, w.id).subscribe({
      next: () => {
        this.joined.add(w.id); // UI sofort umschalten
      },
      error: () => {
        this.errorMsg = 'Konnte nicht beitreten. Bitte nochmal versuchen.';
      }
    });
  }

  loeschen(w: WahllisteDto): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.errorMsg = '';

    this.service.austreten(kandidatId, w.id).subscribe({
      next: () => {
        this.joined.delete(w.id); // UI sofort umschalten
      },
      error: () => {
        this.errorMsg = 'Konnte nicht austreten. Bitte nochmal versuchen.';
      }
    });
  }
}

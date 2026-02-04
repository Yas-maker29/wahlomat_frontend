import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { WahllistenKandidatService, WahllisteDto , KandidatListenDto} from '../../services/wahllisten-kandidat.service';
import { HttpClient } from '@angular/common/http';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {MatOptionModule} from '@angular/material/core';


@Component({
  selector: 'app-wahllisten-kandidat',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatSelectModule, MatOptionModule],

  templateUrl: './wahllisten-kandidat.html',
  styleUrls: ['./wahllisten-kandidat.scss']
})
export class WahllistenKandidatComponent implements OnInit {
  loading = true;
  public popupWahllistenName: string = '';

  errorMsg = '';
// cache damit fachbereichName nach reload nicht verloren geht

  wahllisten: WahllisteDto[] = [];
  private alleListenCache: WahllisteDto[] = [];
  joined = new Set<string>(); // IDs der Wahllisten, wo Kandidat drin ist
  // dropdown filter
  selectedGremium: string = 'Alle';
  gremien: string[] = ['Alle'];
  kandidatHatBewertet = false;
  private readonly apiBase = 'http://localhost:8080';
  // Speichert die ID der aktuell geöffneten Wahlliste
  public geoeffneteWahllisteId: string | null = null;
  // Speichert die Liste der Kandidaten für die geöffnete Wahlliste
  public kandidaten: KandidatListenDto[] = [];
  // Ladezustand für die Kandidatenliste
  public kandidatenLaden = false;

  constructor(
    private auth: AuthService,
    private service: WahllistenKandidatService,

    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) {
      this.loading = false;
      this.errorMsg = 'Nicht eingeloggt: Kandidaten-ID fehlt.';
      return;
    }

    this.checkBewertungenFinal(kandidatId);

    // 1) alle Wahllisten laden
    this.service.getAlleWahllisten().subscribe({
      next: (listen) => {
        const alleListen = listen ?? [];
        this.alleListenCache = alleListen;  // merken für später (reload)


        // joined ids bestimmen (damit Entfernen geht)
        this.service.getMeineWahllistenIds(kandidatId, alleListen).subscribe({
          next: (ids) => {
            (ids ?? []).forEach(id => this.joined.add(id));

            // jetzt die gefilterten Listen vom Backend holen
            // backend filter: nur passende + globale wahllisten
            this.service.getVerfuegbareWahllisten(kandidatId).subscribe({
              next: (verfuegbar: WahllisteDto[]) => {

                // merge: joined + verfügbare (ohne duplikate)
                const byId = new Map<string, WahllisteDto>();
                alleListen.forEach((w: WahllisteDto) => byId.set(w.id, w));// anreichern aus cache, damit fachbereichName bleibt

// joined + verfügbare zusammenbauen (damit entfernen immer geht)

                const result: WahllisteDto[] = [];

                // 1) joined listen rein (voll mit fachbereichName)
                for (const id of this.joined) {
                  const full = byId.get(id);
                  if (full) result.push({ ...full });
                }

                // 2) verfügbare listen rein
                for (const v of (verfuegbar ?? [])) {
                  if (this.joined.has(v.id)) continue;

                  const full = byId.get(v.id);
                  result.push({
                    id: v.id,
                    name: full?.name ?? v.name,
                    gremiumName: full?.gremiumName ?? v.gremiumName,
                    fachbereichName: full?.fachbereichName,
                    gremiumId: v.gremiumId
                  });
                }

                // dropdown options aus listen bauen


                this.gremien = this.buildGremien(this.alleListenCache);


                this.wahllisten = result;
                this.loading = false;
              },
              error: () => {
                this.loading = false;
                this.errorMsg = 'Fehler beim Laden der gefilterten Wahllisten.';
              }
            });
          },
          error: () => {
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
// NEUE METHODE: Wird aufgerufen, wenn eine Wahlliste angeklickt wird
  public toggleKandidatenAnzeige(wahllisteId: string): void {
    // Wahlliste aus dem Cache holen (für den Namen)
    const w = this.alleListenCache.find(x => x.id === wahllisteId);
    if (!w) return;

    // Popup-Daten setzen
    this.popupWahllistenName = w.name;
    this.geoeffneteWahllisteId = wahllisteId;
    this.kandidatenLaden = true;
    this.kandidaten = [];

    // Kandidaten laden
    this.service.getKandidatenFuerWahlliste(wahllisteId).subscribe({
      next: (kandidaten: KandidatListenDto[]) => {
        this.kandidaten = kandidaten
          .slice() // Kopie, damit Originaldaten nicht verändert werden
          .sort((a, b) =>
            a.nachname.localeCompare(b.nachname, 'de', { sensitivity: 'base' })
          );

        this.kandidatenLaden = false;
      },

    });
  }


  // NEUE METHODE: Schliesst das Kandidatenfenster
  public schliesseKandidatenFenster(): void {
    this.geoeffneteWahllisteId = null;
    this.kandidaten = [];
  }
  istEingetragen(wahllisteId: string): boolean {
    return this.joined.has(wahllisteId);
  }
  get gefilterteWahllisten(): WahllisteDto[] {
    let basis = this.alleListenCache;

    if (this.selectedGremium !== 'Alle') {
      basis = basis.filter(
        w => (w.gremiumName ?? '') === this.selectedGremium
      );
    }

    return basis;
  }

  hinzufuegen(w: WahllisteDto): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;
    if (this.kandidatHatBewertet) return;

    this.errorMsg = '';

    this.service.beitreten(kandidatId, w.id).subscribe({
      // nach join neu laden, damit liste korrekt ist
      next: () => {
        this.joined.add(w.id);
        this.reload();
      },

      error: () => {
        this.errorMsg = 'Konnte nicht beitreten. Bitte nochmal versuchen.';
      }
    });
  }

  loeschen(w: WahllisteDto): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;
    if (this.kandidatHatBewertet) return;

    this.errorMsg = '';

    this.service.austreten(kandidatId, w.id).subscribe({
      next: () => {
        this.joined.delete(w.id);
        // nach leave neu laden
        this.reload();
      },

      error: () => {
        this.errorMsg = 'Konnte nicht austreten. Bitte nochmal versuchen.';
      }
    });
  }


  private buildWahllisten(): void {
    const result: WahllisteDto[] = [];
    const byId = new Map<string, WahllisteDto>();
    this.alleListenCache.forEach(w => byId.set(w.id, w));

    // 1️⃣ Alle joined Listen zuerst
    for (const id of this.joined) {
      const full = byId.get(id);
      if (full) result.push({ ...full });
    }

    // 2️⃣ Alle übrigen Listen hinzufügen
    this.alleListenCache.forEach(w => {
      if (!this.joined.has(w.id)) result.push({ ...w });
    });

    this.wahllisten = result;
  }

  // sammelt alle gremien für dropdown
  private buildGremien(listen: WahllisteDto[]): string[] {
    const set = new Set<string>();
    for (const w of listen) {
      if (w.gremiumName) set.add(w.gremiumName);
    }
    return ['Alle', ...Array.from(set)];
  }
// refresh nach ändern (holt verfügbare neu)
  private reload(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.service.getVerfuegbareWahllisten(kandidatId).subscribe({
      next: (verfuegbar: WahllisteDto[]) => {
        // wir bauen die wahllisten neu aus Cache + joined IDs
        this.buildWahllisten();
      },
      error: () => {
        this.errorMsg = 'Fehler beim Neuladen der Wahllisten.';
      }
    });
  }




  private checkBewertungenFinal(kandidatId: string): void {
    this.http.get<any[]>(`${this.apiBase}/bewertungen/kandidat/${kandidatId}`).subscribe({
      next: (rows) => {
        const list = rows ?? [];
        this.kandidatHatBewertet = list.length > 0;
      },
      error: () => {
        // Wenn Backend-Check fehlschlägt: lieber nicht sperren, damit Seite nutzbar bleibt
        this.kandidatHatBewertet = false;
      }
    });
  }

}

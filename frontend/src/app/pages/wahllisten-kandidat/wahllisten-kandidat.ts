import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import {
  WahllistenKandidatService,
  WahllisteDto,
  KandidatListenDto
} from '../../services/wahllisten-kandidat.service';
import { HttpClient } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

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

  // ✅ DAS ist die Liste, die im UI angezeigt wird (joined + verfügbare, bereits gefiltert)
  wahllisten: WahllisteDto[] = [];

  // Cache: alle Listen (nur zum "anreichern" von Namen/fachbereichName etc.)
  private alleListenCache: WahllisteDto[] = [];

  // IDs der Wahllisten, wo Kandidat drin ist
  joined = new Set<string>();

  // dropdown filter
  selectedGremium: string = 'Alle';
  gremien: string[] = ['Alle'];

  kandidatHatBewertet = false;
  private readonly apiBase = 'http://localhost:8080';

  // Popup Kandidatenliste
  public geoeffneteWahllisteId: string | null = null;
  public kandidaten: KandidatListenDto[] = [];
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

    // 1) alle Wahllisten laden (Cache)
    this.service.getAlleWahllisten().subscribe({
      next: (listen) => {
        const alleListen = listen ?? [];
        this.alleListenCache = alleListen;

        // 2) joined ids bestimmen (damit Entfernen immer geht)
        this.service.getMeineWahllistenIds(kandidatId, alleListen).subscribe({
          next: (ids) => {
            this.joined.clear();
            (ids ?? []).forEach(id => this.joined.add(id));

            // 3) verfügbare Listen vom Backend holen (FB-Filter macht Backend)
            this.service.getVerfuegbareWahllisten(kandidatId).subscribe({
              next: (verfuegbar: WahllisteDto[]) => {
                const result = this.mergeJoinedUndVerfuegbar(alleListen, verfuegbar ?? []);

                // ✅ pro Gremium nur 1 Liste (wenn bereits gewählt)
                this.wahllisten = this.filterNurEineListeProGremium(result);

                // ✅ Dropdown aus sichtbaren Listen
                this.gremien = this.buildGremien(this.wahllisten);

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
            this.errorMsg = 'Fehler beim Laden deiner Wahllisten.';
          }
        });
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Fehler beim Laden der Wahllisten.';
      }
    });
  }

  // =======================
  // Popup Kandidatenanzeige
  // =======================
  public toggleKandidatenAnzeige(wahllisteId: string): void {
    const w = this.alleListenCache.find(x => x.id === wahllisteId);
    if (!w) return;

    this.popupWahllistenName = w.name;
    this.geoeffneteWahllisteId = wahllisteId;
    this.kandidatenLaden = true;
    this.kandidaten = [];

    this.service.getKandidatenFuerWahlliste(wahllisteId).subscribe({
      next: (kandidaten: KandidatListenDto[]) => {
        this.kandidaten = (kandidaten ?? [])
          .slice()
          .sort((a, b) =>
            a.nachname.localeCompare(b.nachname, 'de', { sensitivity: 'base' })
          );
        this.kandidatenLaden = false;
      },
      error: () => {
        this.kandidatenLaden = false;
        this.errorMsg = 'Fehler beim Laden der Kandidaten.';
      }
    });
  }

  public schliesseKandidatenFenster(): void {
    this.geoeffneteWahllisteId = null;
    this.kandidaten = [];
  }

  // =======================
  // UI Helfer
  // =======================
  istEingetragen(wahllisteId: string): boolean {
    return this.joined.has(wahllisteId);
  }

  // ✅ Template nutzt diesen Getter
  get gefilterteWahllisten(): WahllisteDto[] {
    // ✅ Nach dem Bewerten: nur noch eigene Listen anzeigen
    let basis: WahllisteDto[];

    if (this.kandidatHatBewertet) {
      basis = this.alleListenCache.filter(w => this.joined.has(w.id));
    } else {
      // ✅ Vor dem Bewerten: aktuelles Verhalten beibehalten
      basis = this.wahllisten;
    }

    // Gremium-Dropdown weiterhin anwenden
    if (this.selectedGremium !== 'Alle') {
      basis = basis.filter(w => (w.gremiumName ?? '') === this.selectedGremium);
    }

    return basis;
  }


  // =======================
  // Aktionen: Hinzufügen / Entfernen
  // =======================
  hinzufuegen(w: WahllisteDto): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;
    if (this.kandidatHatBewertet) return;

    this.errorMsg = '';

    this.service.beitreten(kandidatId, w.id).subscribe({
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
        this.reload();
      },
      error: () => {
        this.errorMsg = 'Konnte nicht austreten. Bitte nochmal versuchen.';
      }
    });
  }

  // =======================
  // Reload: korrekt neu bauen
  // =======================
  private reload(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.service.getVerfuegbareWahllisten(kandidatId).subscribe({
      next: (verfuegbar: WahllisteDto[]) => {
        const result = this.mergeJoinedUndVerfuegbar(this.alleListenCache, verfuegbar ?? []);

        this.wahllisten = this.filterNurEineListeProGremium(result);
        this.updateGremienDropdown();

      },
      error: () => {
        this.errorMsg = 'Fehler beim Neuladen der Wahllisten.';
      }
    });
  }

  // =======================
  // Merge-Logik (joined + verfügbare)
  // =======================
  private mergeJoinedUndVerfuegbar(alleListen: WahllisteDto[], verfuegbar: WahllisteDto[]): WahllisteDto[] {
    const byId = new Map<string, WahllisteDto>();
    (alleListen ?? []).forEach(w => byId.set(w.id, w));

    const result: WahllisteDto[] = [];

    // 1) joined listen rein (voll mit fachbereichName)
    for (const id of this.joined) {
      const full = byId.get(id);
      if (full) result.push({ ...full });
    }

    // 2) verfügbare listen rein (ohne duplikate), angereichert aus cache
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

    return result;
  }

  // =======================
  //  Pro Gremium nur 1 Liste sichtbar, wenn Kandidat dort schon eingetragen ist
  // =======================

  private filterNurEineListeProGremium(listen: WahllisteDto[]): WahllisteDto[] {

    //  Solange Kandidat auf keiner Liste ist → NICHT filtern
    if (this.joined.size === 0) {
      return listen;
    }

    const joinedByGremium = new Map<string, string>();

    for (const id of this.joined) {
      const w = this.alleListenCache.find(x => x.id === id);
      if (!w) continue;

      const gId = w.gremiumId != null ? String(w.gremiumId) : null;
      if (gId) joinedByGremium.set(gId, w.id);
    }

    return (listen ?? []).filter(w => {
      const gId = w?.gremiumId != null ? String(w.gremiumId) : null;
      if (!gId) return true;

      const joinedId = joinedByGremium.get(gId);
      return !joinedId || joinedId === w.id;
    });
  }



  // sammelt alle gremien für dropdown
  private buildGremien(listen: WahllisteDto[]): string[] {
    const set = new Set<string>();
    for (const w of (listen ?? [])) {
      if (w.gremiumName) set.add(w.gremiumName);
    }
    return ['Alle', ...Array.from(set)];
  }

  private updateGremienDropdown(): void {
    const basis = this.kandidatHatBewertet
      ? this.alleListenCache.filter(w => this.joined.has(w.id))
      : this.wahllisten;

    this.gremien = this.buildGremien(basis);

    // falls ausgewähltes Gremium nicht mehr existiert → zurück auf "Alle"
    if (!this.gremien.includes(this.selectedGremium)) {
      this.selectedGremium = 'Alle';
    }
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

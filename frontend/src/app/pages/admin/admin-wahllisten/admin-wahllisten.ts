import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WahllistenStoreService, WahllisteResponse, KandidatListenDto }
  from '../../../services/wahllisten-store.service';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {MatOptionModule} from '@angular/material/core';


type GremiumGroup = {
  gremiumName: string;
  listen: WahllisteResponse[];
};


@Component({/*macht aus der ts-klasse angular komponente*/
  selector: 'app-admin-wahllisten',/*selector ist der name der component, die angular einließt*/
  standalone: true,/*macht component selbstaendig(gibt ihr alles was sie braucht*/
  imports: [CommonModule, RouterLink, FormsModule, MatFormFieldModule, MatSelectModule, MatOptionModule],/*macht bestimmte Funktionen im HTML möglich, z. B. eine Schleife*/
  templateUrl: './admin-wahllisten.html',/*zeigt component den weg zur html-datei*/
  styleUrls: ['./admin-wahllisten.scss']/*git den weg zu css*/
})
export class AdminWahllisten implements OnInit {
  wahllisten: WahllisteResponse[] = [];
  /*eine klasse AdminWahllisten ensteht welche das Interface OnInit aus Angular implementiert hat.
  das Interface bringt die methode ngOnInit() mit, welche daten laden kann. hier genutzt um
  Wahllisten zu laden und in das Array abzuspeichern*/


  // Status des Löschdialogs
  confirmOpen = false;
  listeZumLoeschen: WahllisteResponse | null = null;

  // Status des Kandidat-Entfernen-Dialogs
  kandidatConfirmOpen = false;
  kandidatZumLoeschen: {
    listeId: string;
    kandidatId: string;
    vorname: string;
    nachname: string;
  } | null = null;


 // Filter: aktuell gewählte Filterwerte
  selectedGremiumName = '';
  selectedFachbereichName = '';

  // Gruppierte Darstellung der Wahllisten nach Gremium
  grouped: GremiumGroup[] = [];

 // welche Wahlliste ist gerade aufgeklappt
  expandedListeId: string | null = null;

  kandidatenByListeId: Record<string, KandidatListenDto[]> = {};
  kandidatenLoading: Record<string, boolean> = {};
  kandidatenError: Record<string, string> = {};


    // Feste Fachbereiche (Stammdaten)
    readonly alleFachbereiche: string[] = [
      'FB 1',
      'FB 2',
      'FB 3',
      'FB 4',
      'FB 5'

    ];


  constructor(private store: WahllistenStoreService) {}

  ngOnInit(): void {
    this.laden();
   }
/*wir erzeugen eine klasse AdminWahllisten und durch das interface die ngOnInit() methode,
die etwas aus der Datenbank laden kann. der konstruktor gibt die Verbindung unserer ts-datei an den service unseres ganzen Projektes,
welcher auch Verbindung zum backend und Datenbank macht. ngOnInit(): void { this.laden(); } das array
kann nun mit Wahllisten aus der DB befüllt werden, da der service welcher die Wahllisten Zugang hat diese übergibt.*/

// Lädt die Wahllisten vom Service und baut danach die gruppierte Ansicht auf
  laden(): void {
    this.store.getAlle().subscribe({
      next: (data) => {
        this.wahllisten = data ?? [];
        this.buildGrouped();
      },
      error: (e) => console.error('Wahllisten konnten nicht geladen werden', e),
    });
  }


 // Liefert alle vorhandenen Gremien aus den geladenen Wahllisten (alphabetisch sortiert)
  getGremienOptions(): string[] {
    const set = new Set<string>();
    for (const w of this.wahllisten) {
      if (w.gremiumName) set.add(w.gremiumName);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'de'));
  }
// Fachbereich-Optionen
  getFachbereichOptions(): string[] {
    return this.alleFachbereiche;
  }

// Fachbereich-Filter nur bei FBR/FSR anzeigen
  showFachbereichFilter(): boolean {
    const g = (this.selectedGremiumName || '').toLowerCase();
    return g.includes('fachbereichsrat') || g.includes('fachschaftsrat');
  }
// Beim Wechsel des Gremiums: Fachbereich zurücksetzen und Ansicht neu aufbauen
  onGremiumChange(): void {
    this.selectedFachbereichName = '';
    this.expandedListeId = null;
    this.buildGrouped();
  }

  onFachbereichChange(): void {
    this.expandedListeId = null;
    this.buildGrouped();
  }

// Wendet Filter an, gruppiert die Daten nach Gremium und sortiert Gruppen + Listen
  private buildGrouped(): void {
    let data = [...this.wahllisten];

    // Filter anwenden
    if (this.selectedGremiumName) {
      data = data.filter(w => w.gremiumName === this.selectedGremiumName);
    }
    if (this.showFachbereichFilter() && this.selectedFachbereichName) {
      data = data.filter(w => w.fachbereichName === this.selectedFachbereichName);
    }

    // Gruppieren
    const map = new Map<string, WahllisteResponse[]>();
    for (const w of data) {
      const key = w.gremiumName || 'Unbekannt';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(w);
    }

    // Sortieren
    const gremien = Array.from(map.keys()).sort((a, b) => a.localeCompare(b, 'de'));

    this.grouped = gremien.map(g => ({
      gremiumName: g,
      listen: (map.get(g) || []).sort((a, b) =>
        (a.listenname || '').localeCompare((b.listenname || ''), 'de')
      )
    }));
  }

 // Öffnet/Schließt die Details einer Wahlliste
  toggleListe(liste: WahllisteResponse): void {
    const next = (this.expandedListeId === liste.id) ? null : liste.id;
    this.expandedListeId = next;

    if (next) {
      this.ladeKandidaten(liste.id);
    }
  }

private ladeKandidaten(wahllisteId: string): void {
  // nicht neu laden,wenn schon da
  if (this.kandidatenByListeId[wahllisteId]) return;

  this.kandidatenLoading[wahllisteId] = true;
  this.kandidatenError[wahllisteId] = '';

  this.store.getKandidatenVonWahlliste(wahllisteId).subscribe({
    next: (data) => {
      const kandidaten = (data ?? []).slice().sort((a, b) =>
        (a.nachname ?? '').localeCompare((b.nachname ?? ''), 'de', { sensitivity: 'base' })
      );

      this.kandidatenByListeId[wahllisteId] = kandidaten;
      this.kandidatenLoading[wahllisteId] = false;
    },

    error: (err) => {
      console.error('GET Kandidaten fehlgeschlagen', err);
      this.kandidatenByListeId[wahllisteId] = [];
      this.kandidatenError[wahllisteId] = 'Kandidat:innen konnten nicht geladen werden.';
      this.kandidatenLoading[wahllisteId] = false;
    }
  });


}

// Entfernt einen Kandidaten aus einer Wahlliste.
// Es wird nur die Zuordnung gelöscht (nicht der Kandidat im System).
// Vor dem Aufruf wird eine kurze Bestätigung angezeigt, damit nichts aus Versehen gelöscht wird.
// Öffnet den Dialog zum Entfernen eines Kandidaten
kandidatLoeschenFragen(listeId: string, kandidatId: string, vorname: string, nachname: string): void {
  this.kandidatZumLoeschen = { listeId, kandidatId, vorname, nachname };
  this.kandidatConfirmOpen = true;
}

// Schließt den Dialog ohne zu entfernen
abbrechenKandidatLoeschen(): void {
  this.kandidatConfirmOpen = false;
  this.kandidatZumLoeschen = null;
}

// Entfernt den Kandidaten nach Bestätigung
bestaetigeKandidatLoeschen(): void {
  if (!this.kandidatZumLoeschen) return;

  const { listeId, kandidatId } = this.kandidatZumLoeschen;

  this.store.loescheKandidatVonWahlliste(listeId, kandidatId).subscribe({
    next: () => {
      this.kandidatenByListeId[listeId] =
        (this.kandidatenByListeId[listeId] ?? []).filter(k => k.kandidatenId !== kandidatId);

      this.abbrechenKandidatLoeschen();
    },
    error: (err) => {
      console.error('Kandidat konnte nicht entfernt werden', err);
      this.kandidatenError[listeId] = 'Kandidat:in konnte nicht entfernt werden.';
    }
  });
}


// Prüft, ob eine Wahlliste aktuell aufgeklappt ist
  isExpanded(liste: WahllisteResponse): boolean {
    return this.expandedListeId === liste.id;
  }

// Öffnet den Bestätigungsdialog für die ausgewählte Wahlliste
  loeschenFragen(liste: WahllisteResponse): void {
    this.listeZumLoeschen = liste;
    this.confirmOpen = true;
  }

// Schließt den Bestätigungsdialog ohne zu löschen
  abbrechenLoeschen(): void {
    this.confirmOpen = false;
    this.listeZumLoeschen = null;
  }

 // Löscht die ausgewählte Wahlliste und lädt anschließend die Daten neu
  bestaetigeLoeschen(): void {
    if (!this.listeZumLoeschen) return;

    this.store.loeschen(this.listeZumLoeschen.id).subscribe({
      next: () => {
        this.abbrechenLoeschen();
        this.laden();
      },
      error: (e) => console.error('Löschen fehlgeschlagen', e),
    });
  }

// Vollständiger Anzeigename inkl. Gremium und optional Fachbereich
  formatWahllisteName(liste: WahllisteResponse): string {
    if (liste.fachbereichName) {
      return `${liste.listenname} – ${liste.gremiumName} (${liste.fachbereichName})`;
    }
    return `${liste.listenname} – ${liste.gremiumName}`;
  }

//  Kurzformat des Wahllistennamens für die Anzeige in der Liste
formatWahllisteKurz(liste: WahllisteResponse): string {
  if (liste.fachbereichName) {
    return `${liste.listenname} (${liste.fachbereichName})`;
  }
  return `${liste.listenname}`;
 }

}

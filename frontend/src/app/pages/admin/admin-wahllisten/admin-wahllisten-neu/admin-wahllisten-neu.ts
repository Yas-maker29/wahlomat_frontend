import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { WahllistenStoreService, GremiumAntwort, FachbereichAntwort } from '../../../../services/wahllisten-store.service';


@Component({
  selector: 'app-admin-wahllisten-neu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-wahllisten-neu.html',
  styleUrls: ['./admin-wahllisten-neu.scss']
})
export class AdminWahllistenNeu implements OnInit {

  name = '';
  gremium: GremiumAntwort | null = null;
  /*beim laden der HTML ist erst mal nichts eingegeben*/

  fachbereich: FachbereichAntwort | null = null;
  fachbereiche: FachbereichAntwort[] = [];

  gremien: GremiumAntwort[] = [];



  message = '';
  messageType: 'error' | 'success' | '' = '';
  /*Es wird eine neue Angular-Komponente AdminWahllistenNeu als TypeScript-Klasse erstellt,
  die das Interface OnInit implementiert.
  Dadurch kann Angular beim Start der Komponente die Methode ngOnInit() aufrufen, die verbindung zum service machet.
  Die Variablen werden mit leeren Startwerten ('' oder null) initialisiert,
  damit beim ersten Laden der Seite keine Eingaben und keine Fehlermeldungen sichtbar sind.
  Über [(ngModel)] werden spätere Eingaben des Admins aus dem HTML in diese Variablen übernommen.
  message und messageType steuern die Anzeige von Rückmeldungen und sind beim Start leer,
  damit zunächst keine Meldung angezeigt wird.
  Zum Zeitpunkt der Initialisierung sind alle Variablen nur definiert –
  ihre eigentliche Nutzung erfolgt erst durch Admin oder Logik in Methoden wie ngOnInit() oder speichern().*/

  constructor(private store: WahllistenStoreService, private router: Router) {}
  /*im konstruktor entstehen variablen, die wir in der Datei ts verwenden.
   this.store ist die Verbindung zum service und ermöglicht Methoden wie:
   erstellen() oder holeFachbereich(), holeGremium().
   this.router ist auch eine variable die im konstuktor ensteht.
   sie macht es möglich methoden aus der Datei router zu verwenden.
   das brauchen wir damit der Butten abbrechen den Pfad zur vorherigen Seite kennt
   oder auch nach dem speichern die vorherige Seite angezeigt wird*/

  /*ngOnInit() wird von Angular immer dann genutzt, wenn eine Komponente (Webseite) neu
  geladen wird, nicht bei interaktion mit Admin! */

  ngOnInit(): void { /*ngOnInit() laed alles, was die Seite zum Start braucht*/
    this.store.holeGremien().subscribe({/*holeGremien() macht HTTP-Request(Request startet erst durch .subscribe)*/
      next: (data) => this.gremien = data,/*Gremium wird .subscribe zurueckgegeben und in gremium gespeichert(in HTML *ngFor="let g of gremien" funktioniert)*/
      error: () => {/*abfangen von fehler z.b. falsche URL/Netzwerkfehler(500/404),Backend nicht erreichbar*/
        this.messageType = 'error';/*in der HTML-Datei wird jetzt error uebergeben und der text dem admin angezeigt*/
        this.message = 'Gremien konnten nicht geladen werden.';
      }
    });
  }

  // NEU: true nur bei Fachbereichsrat/Fachschaftsrat
  showFachbereichDropdown(): boolean {
    const n = (this.gremium?.name ?? '').toLowerCase().trim();
    return n.includes('fachbereichsrat') || n.includes('fachschaftsrat');
  }

  // Wird aufgerufen, sobald das Gremium geändert wird
  onGremiumChange(): void {
    // Wenn kein FB-Gremium -> reset
    if (!this.showFachbereichDropdown()) {
      this.fachbereich = null;
      this.fachbereiche = [];
      return;
    }

    // FB-Gremium -> GET /api/fachbereiche
    this.store.holeFachbereiche().subscribe({
      next: (data) => {
        this.fachbereiche = data;
        // optional: falls vorher was ausgewählt war, aber Liste neu geladen wird
        if (this.fachbereich && !data.some(fb => fb.id === this.fachbereich!.id)) {
          this.fachbereich = null;
        }
      },
      error: () => {
        this.messageType = 'error';
        this.message = 'Fachbereiche konnten nicht geladen werden.';
      }
    });
  }

  // Wird aufgerufen, sobald im Dropdown ein Fachbereich gewählt wird
  onFachbereichChange(): void {
    if (!this.fachbereich?.id) return;

    // GET /api/fachbereiche/{id}
    this.store.holeFachbereich(this.fachbereich.id).subscribe({
      next: (fb) => {
        // falls du wirklich “den echten” aus dem Backend setzen willst:
        this.fachbereich = fb;
      },
      error: () => {
        this.messageType = 'error';
        this.message = 'Ausgewählter Fachbereich konnte nicht geladen werden.';
        this.fachbereich = null;
      }
    });
  }

  speichern(): void {
    if (!this.name.trim() || !this.gremium) {
      this.messageType = 'error';
      this.message = 'Bitte Listenname und Gremium auswählen.';
      return;
    }

    // NEU: Fachbereich ist Pflicht, aber nur bei den zwei Gremien
    if (this.showFachbereichDropdown() && !this.fachbereich) {
      this.messageType = 'error';
      this.message = 'Bitte Fachbereich auswählen.';
      return;
    }

    const payload: any = {
      listenname: this.name.trim(),
      gremiumId: this.gremium.gremiumId,
      // Optional mitsenden, wenn benötigt:
      ...(this.showFachbereichDropdown() ? { fachbereichId: this.fachbereich!.id } : {})
    };

    this.store.erstellen(payload).subscribe({
      next: () => {
        this.messageType = 'success';
        this.message = 'Wahlliste erfolgreich erstellt';
        setTimeout(() => this.router.navigate(['/admin/wahllisten']), 700);
      },
      error: (e) => {
        console.error(e);
        this.messageType = 'error';
        this.message = 'Erstellen fehlgeschlagen.';
      }
    });
  }

  abbrechen(): void {
    this.router.navigate(['/admin/wahllisten']);
  }
}

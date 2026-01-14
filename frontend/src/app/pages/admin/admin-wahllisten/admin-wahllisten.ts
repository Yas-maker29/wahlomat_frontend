import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';


import { WahllistenStoreService, WahllisteResponse }
  from '../../../services/wahllisten-store.service';



@Component({/*macht aus der ts-klasse angular komponente*/
  selector: 'app-admin-wahllisten',/*selector ist der name der component, die angular einließt*/
  standalone: true,/*macht component selbstaendig(gibt ihr alles was sie braucht*/
  imports: [CommonModule, RouterLink],/*macht bestimmte Funktionen im HTML möglich, z. B. eine Schleife*/
  templateUrl: './admin-wahllisten.html',/*zeigt component den weg zur html-datei*/
  styleUrls: ['./admin-wahllisten.scss']/*git den weg zu css*/
})

export class AdminWahllisten implements OnInit {
  wahllisten: WahllisteResponse[] = [];

  /*eine klasse AdminWahllisten ensteht welche das Interface OnInit aus Angular implementiert hat.
   das Interface bringt die methode ngOnInit() mit, welche daten laden kann. hier genutzt um
   Wahllisten zu laden und in das Array abzuspeichern*/

  confirmOpen = false;
  listeZumLoeschen: WahllisteResponse | null = null;

  constructor(private store: WahllistenStoreService) {
  }

  ngOnInit(): void {
    this.laden();
  }

  laden(): void {
    this.store.getAlle().subscribe({
      next: (data) => (this.wahllisten = data),
      error: (e) => console.error('Wahllisten konnten nicht geladen werden', e),
    });
  }

  loeschenFragen(liste: WahllisteResponse): void {
    this.listeZumLoeschen = liste;
    this.confirmOpen = true;
  }

  abbrechenLoeschen(): void {
    this.confirmOpen = false;
    this.listeZumLoeschen = null;
  }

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

  /*wir erzeugen eine klasse AdminWahllisten und durch das interface die ngOnInit() methode,
   die etwas aus der Datenbank laden kann. der konstruktor gibt die Verbindung unserer ts-datei an den service unseres ganzen Projektes,
    welcher auch Verbindung zum backend und Datenbank macht. ngOnInit(): void { this.wahllisten = this.store.getAlle(); das array
    kann nun mit Wahllisten aus der DB befüllt werden, da der service welcher die Wahllisten Zugang hat diese übergibt.*/

  formatWahllisteName(liste: WahllisteResponse): string {
    if (liste.fachbereichName) {
      return `${liste.listenname} – ${liste.gremiumName} (${liste.fachbereichName})`;
    }
    return `${liste.listenname} – ${liste.gremiumName}`;
  }

}


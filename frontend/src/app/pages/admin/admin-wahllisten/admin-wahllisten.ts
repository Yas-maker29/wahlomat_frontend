import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';


import { WahllistenStoreService, Wahlliste }
  from '../../../services/wahllisten-store.service';


@Component({/*macht aus der ts-klasse angular komponente*/
  selector: 'app-admin-wahllisten',/*selector ist der name der component, die angular einließt*/
  standalone: true,/*macht component selbstaendig(gibt ihr alles was sie braucht*/
  imports: [CommonModule, RouterLink],/*macht bestimmte Funktionen im HTML möglich, z. B. eine Schleife*/
  templateUrl: './admin-wahllisten.html',/*zeigt component den weg zur html-datei*/
  styleUrls: ['./admin-wahllisten.scss']/*git den weg zu css*/
})

export class AdminWahllisten implements OnInit {
  wahllisten: Wahlliste[] = [];
  /*eine klasse AdminWahllisten ensteht welche das Interface OnInit aus Angular implementiert hat.
   das Interface bringt die methode ngOnInit() mit, welche daten laden kann. hier genutzt um
   Wahllisten zu laden und in das Array abzuspeichern*/

  constructor(private store: WahllistenStoreService) {}

  ngOnInit(): void {
    this.wahllisten = this.store.getAlle();
  }
  /*wir erzeugen eine klasse AdminWahllisten und durch das interface die ngOnInit() methode,
   die etwas aus der Datenbank laden kann. der konstruktor gibt die Verbindung unserer ts-datei an den service unseres ganzen Projektes,
    welcher auch Verbindung zum backend und Datenbank macht. ngOnInit(): void { this.wahllisten = this.store.getAlle(); das array
    kann nun mit Wahllisten aus der DB befüllt werden, da der service welcher die Wahllisten Zugang hat diese übergibt.*/

  loeschen(liste: Wahlliste): void {/*methodenname loeschen, liste wird uebergeben*/
    const ok = confirm(`Wahlliste "${liste.name}" wirklich löschen?`);
    if (!ok) return;/*confirm() ist eine browser-funktion,welche popup öffnet und fragt ok/abbrechen
    gibt true/false zurueck. return beendet methode sofort(kein loeschen)*/

    this.store.loeschen(liste.id);/*stor = service wird aufgerufen und die id der zu loesenden liste uebergeben*/
    this.wahllisten = this.store.getAlle();/*wahlliste wird nicht mehr angezeigt*/
  }
  formatWahllisteName(liste: Wahlliste): string {/*methodenname:formatWahllisteName,bekommte eine liste und gibt string zurueck */
    const brauchtFachbereich =/*gibt brauchtFachbeich ist true fallsn fachbereich mit in den namen soll*/
      liste.gremium === 'Fachbereichsrat' ||
      liste.gremium === 'Fachschaftsrat';

    if (brauchtFachbereich && liste.fachbereich != null) {/*sorgt dafuer, dass fachbereich nicht null ist(sicherheisfunktion)*/
      return `${liste.name} – ${liste.gremium} (FB ${liste.fachbereich})`;/*listenname+gremium+fachbereich ausgabe*/
    }

    return `${liste.name} – ${liste.gremium}`;/*listenname+gremium ohne fachbereich ausgabe*/
  }
}

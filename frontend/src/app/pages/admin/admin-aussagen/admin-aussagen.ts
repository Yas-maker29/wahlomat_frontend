import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-aussagen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-aussagen.html',
  styleUrls: ['./admin-aussagen.scss']
})
export class AdminAussagen {
  // Diese Liste speichert alle Aussagen, die im Admin-Bereich angezeigt werden.
  // Es handelt sich um Dummy Daten
  // Spaeter koennten diese Daten aus einer API oder Datenbank kommen.
  aussagen: string[] = [
    'Die Digitalisierung der Verwaltung muss beschleunigt werden.',
    'Der oeffentliche Nahverkehr sollte kostenlos sein.',
    'Die Studiengebuehren fuer internationale Studierende sollen abgeschafft werden.',
    'Mehr Investitionen in erneuerbare Energien sind notwendig.'
  ];

  // Zustand steuert, ob der Benutzer gerade eine neue Aussage hinzufuegen moechte.
  // Wenn isAdding = true, wird ein Eingabefeld angezeigt, in das der Admin eine neue Aussage tippen kann.
  // Wenn isAdding = false, ist das Eingabefeld verborgen.
  isAdding: boolean = false;

  // Diese Variable speichert den Text, den der Benutzer gerade in das Eingabefeld eintippt,
  // bevor er ihn speichert oder abbricht.
  // Sie ist an das Eingabefeld im HTML per [(ngModel)] gebunden.
  newAussage: string = '';

  // Dieser Zustand aktiviert den Loeschmodus: Wenn isDeleting = true,
  // wird neben jeder Aussage ein „Löschen“-Button angezeigt, mit dem der Admin
  // eine Aussage loeschen kann. In diesem Modus wird das Hinzufuegen deaktiviert.
  isDeleting: boolean = false;

  // Dieser Zustand steuert, ob das Bestaetigungsmodal angezeigt wird.
  // Ein Modal ist ein kleines Fenster, das auf dem Bildschirm erscheint,
  // um den Benutzer zu fragen: „Moechtest du diese Aussage wirklich loeschen?“
  // showConfirmDelete = true: Modal ist sichtbar.
  // showConfirmDelete = false: Modal ist ausgeblendet.
  showConfirmDelete: boolean = false;

  // Diese Variable speichert den konkreten Text der Aussage, die der Benutzer loeschen moechte.
  // Sie wird verwendet, um zu merken: „Welche Aussage soll geloescht werden?“
  // Wenn der Benutzer auf „Loeschen“ klickt, wird dieser Wert auf den Text der Aussage gesetzt.
  // Wenn kein Eintrag ausgewaehlt ist, ist der Wert null.
  itemToDelete: string | null = null;

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf den „Neue Aussage hinzufuegen“-Button klickt.
  // Sie setzt isAdding auf true – das Eingabefeld erscheint.
  // Gleichzeitig wird isDeleting auf false gesetzt, weil der Benutzer nicht gleichzeitig
  // hinzufuegen und loeschen kann – die Modi schliessen sich gegenseitig aus.
  // itemToDelete wird auf null gesetzt, um sicherzustellen, dass kein altes Loeschziel uebrig bleibt.
  // newAussage wird geleert, damit das Eingabefeld leer beginnt – kein alter Text bleibt sichtbar.
  startAdding(): void {
    this.isAdding = true;
    this.isDeleting = false; // Hinzufuegen schliesst Loeschen-Modus
    this.itemToDelete = null;
    this.newAussage = ''; // Eingabefeld leeren
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf „Speichern“ klickt.
  // Zuerst wird geprueft, ob der eingegebene Text nicht nur Leerzeichen enthaelt (trim() entfernt diese).
  // Wenn ein gueltiger Text vorhanden ist, wird er mit push() an das aussagen-Array angehängt.
  // Danach wird der Hinzufuege-Modus automatisch beendet (cancelAdding() wird aufgerufen),
  // sodass das Eingabefeld verschwindet und der Benutzer wieder zur Liste zurueckkehrt.
  saveAussage(): void {
    if (this.newAussage.trim()) {
      this.aussagen.push(this.newAussage.trim());
      this.cancelAdding();
    }
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf „Abbrechen“ klickt,
  // z.B. um das Hinzufuegen abzubrechen, ohne etwas zu speichern.
  // Sie setzt isAdding auf false – das Eingabefeld verschwindet.
  // Sie leert das Eingabefeld (newAussage = '') – der eingegebene Text wird verworfen.
  cancelAdding(): void {
    this.isAdding = false;
    this.newAussage = '';
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf den „Loeschmodus aktivieren“-Button klickt.
  // Sie setzt isDeleting auf true – nun erscheint neben jeder Aussage ein „Löschen“-Button.
  // Gleichzeitig wird isAdding auf false gesetzt, damit der Hinzufuege-Modus deaktiviert wird.
  // newAussage wird geleert – falls das Eingabefeld vorher geoeffnet war, wird es jetzt geschlossen.
  startDeleting(): void {
    this.isDeleting = true;
    this.isAdding = false; // Loeschen schliesst Hinzufuegen-Modus
    this.newAussage = '';
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer den Loeschmodus abbrechen moechte.
  // Sie setzt isDeleting auf false – die „Löschen“-Buttons verschwinden.
  // Sie setzt itemToDelete auf null – falls ein Aussage zur Loeschung markiert war, wird die Markierung aufgehoben.
  // Sie ruft auch cancelDeleteModal() auf, um sicherzustellen, dass das Bestaetigungsmodal
  // nicht unbeabsichtigt offen bleibt, wenn der Benutzer den Loeschmodus verlaesst.
  cancelDeleting(): void {
    this.isDeleting = false;
    this.itemToDelete = null;
    this.cancelDeleteModal(); // Stelle sicher, dass das Modal geschlossen wird
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf das „Löschen“-Symbol neben einer Aussage klickt.
  // Sie speichert den Text der betreffenden Aussage in itemToDelete – also: „Diese Aussage soll geloescht werden.“
  // Sie setzt showConfirmDelete auf true – das Bestaetigungsmodal erscheint mit der Frage:
  // „Moechtest du diese Aussage wirklich loeschen?“
  // Diese Methode wird im HTML mit (click)="confirmDelete(aussage)" aufgerufen.
  confirmDelete(aussage: string): void {
    this.itemToDelete = aussage;
    this.showConfirmDelete = true;
  }

  // Diese Funktion wird aufgerufen, wenn der Benutzer im Modal auf „Loeschen“ klickt.
  // Sie prueft, ob itemToDelete einen gueltigen Wert hat (nicht null).
  // Wenn ja, wird die Aussage direkt geloescht – durch Aufruf von deleteAussageDirectly().
  // Danach wird das Modal automatisch geschlossen mit cancelDeleteModal().
  // Diese Methode ist die eigentliche Loeschlogik – sie veraendert die Daten.
  deleteConfirmed(): void {
    if (this.itemToDelete !== null) {
      this.deleteAussageDirectly(this.itemToDelete);
      this.cancelDeleteModal();
    }
  }

  // Diese Funktion schliesst das Bestaetigungsmodal, ohne etwas zu loeschen.
  // Sie setzt showConfirmDelete auf false – das Modal verschwindet.
  // Sie setzt itemToDelete auf null – die Auswahl wird zurueckgesetzt.
  // Diese Methode wird aufgerufen, wenn der Benutzer auf „Abbrechen“ im Modal klickt.
  cancelDeleteModal(): void {
    this.showConfirmDelete = false;
    this.itemToDelete = null;
  }

  // Diese Funktion fuehrt die eigentliche Loeschaktion durch.
  // Sie sucht den Index der Aussage im aussagen-Array (mit indexOf).
  // Wenn die Aussage gefunden wurde (Index > -1), wird sie mit splice() aus dem Array entfernt.
  // Nach dem Loeschen wird geprueft: Wenn keine Aussagen mehr vorhanden sind,
  // wird der Loeschmodus automatisch deaktiviert (isDeleting = false),
  // damit der Benutzer nicht weiterhin „Löschen“-Buttons sieht, obwohl nichts mehr da ist.
  deleteAussageDirectly(aussage: string): void {
    const index = this.aussagen.indexOf(aussage);
    if (index > -1) {
      this.aussagen.splice(index, 1);
    }
    // Wenn alle Aussagen geloescht wurden, den Loeschmodus beenden
    if (this.aussagen.length === 0) {
      this.isDeleting = false;
    }
  }

  // Diese Funktion dient als „Schnittstelle“ zwischen dem „Löschen“-Button und dem Modal.
  // Frueher hat der Button direkt deleteAussage() aufgerufen – jetzt wird stattdessen
  // zuerst confirmDelete() aufgerufen, um das Modal zu oeffnen.
  // Diese Methode existiert nur, um die bestehende HTML-Verknuepfung (click="deleteAussage(...)")
  // weiterhin funktionieren zu lassen, ohne den Code umzuschreiben.
  // Sie ist ein „Wrapper“, der die neue Logik (Modal) mit der alten Struktur (Button) verbindet.
  deleteAussage(aussage: string): void {
    this.confirmDelete(aussage);
  }

  // Der Konstruktor ist eine spezielle Methode, die automatisch ausgefuehrt wird,
  // wenn diese Komponente erstellt wird.
  // Hier werden zwei Dienste (Services) eingebunden:
  // - ThemeToggle: Dient zum Wechseln zwischen Hell- und Dunkelmodus.
  // - AuthService: Dient zur Verwaltung der Benutzeranmeldung und Berechtigungen.
  // Diese Dienste werden spaeter in anderen Methoden (z.B. toggleTheme()) verwendet.
  constructor(private themeService: ThemeToggle, private auth: AuthService) {}

  // Diese Funktion wird aufgerufen, wenn der Benutzer auf das Sonnen-/Mond-Symbol klickt.
  // Sie ruft die toggleTheme()-Methode des ThemeToggle-Dienstes auf.
  // Dadurch wird der aktuelle Theme-Status (Hell oder Dunkel) umgeschaltet.
  // Die Aenderung wird dann automatisch in der gesamten Anwendung angewendet,
  // weil der ThemeToggle-Dienst global die CSS-Klasse „dark-mode“ am body-Tag setzt.
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

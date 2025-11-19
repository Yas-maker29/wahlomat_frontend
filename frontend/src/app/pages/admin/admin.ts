import { Component } from '@angular/core';
// Stellt Funktionen wie *ngIf, *ngFor usw. zur Verfuegung
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  // Der Selektor, unter dem diese Komponente im HTML verwendet werden kann
  selector: 'app-admin',
  // Zeigt an, dass diese Komponente eigenstaendig ist (Standalone)
  standalone: true,
  imports: [CommonModule, RouterModule],
  // Pfad zur HTML-Datei, die das Template dieser Komponente enthaelt
  templateUrl: './admin.html',
  // Pfad zur SCSS-Datei, die das Styling dieser Komponente definiert
  styleUrls: ['./admin.scss']
})
// Exportiert die Klasse, sodass sie in anderen Dateien verwendet werden kann
export class Admin {
  // Dummy-E-Mail-Adresse des Admins
  adminEmail: string = 'admin.max@wahlomat.de';
  // Dummy-Name des Admins
  adminName: string = 'Max Mustermann';

  // Der Konstruktor injiziert den Router, um zu anderen Seiten navigieren zu koennen
  constructor(private router: Router) {}

  // Methode, die bei Aufruf zur Route /admin/aussagen weiterleitet
  goToAussagen(): void {
    this.router.navigate(['/admin/aussagen']);
  }
}

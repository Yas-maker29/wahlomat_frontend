// Profilseite des Kandidaten: zeigt Name, E-Mail, Bild + einmaligen Info-Text
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../service/auth/auth';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profil',
  standalone: true,
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss'],
  imports: [FormsModule, CommonModule]
})
export class ProfilComponent implements OnInit {


  firstName = '';
  lastName = '';
  email = '';


  infoText = '';


  infoLocked = false;

 
  profileImage: any = null;


  private infoKeyText = '';
  private infoKeyLocked = '';

  constructor(
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.email = this.auth.getEmail() || '';
    const userId = this.auth.getId(); 


    const keySuffix = userId || this.email || 'unknown';

    this.infoKeyText = `profil_info_text_${keySuffix}`;
    this.infoKeyLocked = `profil_info_locked_${keySuffix}`;


    if (this.auth.getRolle() === 'KANDIDAT' && userId) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        },
        error: (err) => {
          console.error('Fehler beim Laden des Kandidaten-Namens', err);
        }
      });
    }


    const storedText = localStorage.getItem(this.infoKeyText);
    const storedLocked = localStorage.getItem(this.infoKeyLocked);

    if (storedText) {
      this.infoText = storedText;
    }
    if (storedLocked === 'true') {
      this.infoLocked = true;
    }
  }





  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.profileImage = reader.result;
    };
    reader.readAsDataURL(input.files[0]);
  }

 
  saveInfo() {

    if (this.infoLocked || !this.infoText.trim()) {
      return;
    }


    localStorage.setItem(this.infoKeyText, this.infoText);
    localStorage.setItem(this.infoKeyLocked, 'true');
    this.infoLocked = true; 

    this.auth.setzeFreitextEinmalig(this.infoText).subscribe({
      next: () => {
        console.log('Freitext auch im Backend gespeichert.');
      },
      error: (err) => {
        console.error('Fehler beim Speichern im Backend (Frontend bleibt trotzdem gesperrt)', err);
      }
    });
  }
}

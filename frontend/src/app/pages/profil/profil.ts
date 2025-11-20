import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profil',
  standalone: true,
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss'],
  imports: [RouterLink, FormsModule, CommonModule]

})
export class ProfilComponent {

  firstName = '';
  lastName = '';

  // E-Mail kommt dynamisch aus AuthService
  email = '';

  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.email = this.auth.getEmail() || '';
    if (this.auth.getRolle() === 'KANDIDAT' && this.auth.getId()) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        },
        error: (err) => {
          console.error('Fehler beim Laden des Kandidaten-Namens', err);
          // Optional: Fallback-Anzeige
          this.firstName = '';
          this.lastName = '';
        }
      });
    }




  }






  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  info1 = "Studiengang: Wirtschaftsinformatik";
  info2 = "Semester: 4";
  info3 = "Interessen: KI, Webentwicklung";

  profileImage: any = null;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];

    const reader = new FileReader();
    reader.onload = () => {
      this.profileImage = reader.result;
    };
    reader.readAsDataURL(file);
  }

  saveInfo() {
    console.log("Info gespeichert:", this.info1, this.info2, this.info3);
    // später ans Backend
  }
}






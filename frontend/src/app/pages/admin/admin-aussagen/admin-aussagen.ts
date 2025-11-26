import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../service/auth/auth';
import { Aussage, AussageService } from '../../../service/admin/aussage'; // Importieret den neuen Service und das Interface

@Component({
  selector: 'app-admin-aussagen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-aussagen.html',
  styleUrls: ['./admin-aussagen.scss']
})
export class AdminAussagen implements OnInit { 


  aussagen: Aussage[] = [];

 
  isAdding: boolean = false;


  newAussage: string = '';

 
  isDeleting: boolean = false;

 
  showConfirmDelete: boolean = false;


  itemToDelete: Aussage | null = null;


  constructor(
    private auth: AuthService,
    private aussageService: AussageService 
  ) {}

  ngOnInit(): void {
    this.holeAussagen();
  }


  holeAussagen(): void {
    this.aussageService.holeAlleAussagen().subscribe({
      next: (data) => {
        this.aussagen = data;
      },
      error: (err) => {
        console.error('Fehler beim Laden der Aussagen:', err);

      }
    });
  }


  startAdding(): void {
    this.isAdding = true;
    this.isDeleting = false;
    this.itemToDelete = null;
    this.newAussage = '';
  }

  
  saveAussage(): void {
    if (this.newAussage.trim()) {
      const adminId = this.auth.getId(); 
      if (!adminId) {
        console.error('Admin ID fehlt. Kann Aussage nicht speichern.');
        return;
      }

      this.aussageService.erstelleAussage(adminId, this.newAussage.trim()).subscribe({
        next: (neueAussage) => {

          this.aussagen.push(neueAussage);
          this.cancelAdding();
        },
        error: (err) => {
          console.error('Fehler beim Speichern der Aussage:', err);

        }
      });
    }
  }

  cancelAdding(): void {
    this.isAdding = false;
    this.newAussage = '';
  }


  startDeleting(): void {
    this.isDeleting = true;
    this.isAdding = false;
    this.newAussage = '';
  }


  cancelDeleting(): void {
    this.isDeleting = false;
    this.itemToDelete = null;
    this.cancelDeleteModal();
  }

  confirmDelete(aussage: Aussage): void {
    this.itemToDelete = aussage;
    this.showConfirmDelete = true;
  }

 
  deleteConfirmed(): void {
    if (this.itemToDelete) {
      this.loescheAussageDirectly(this.itemToDelete);
      this.cancelDeleteModal();
    }
  }

  cancelDeleteModal(): void {
    this.showConfirmDelete = false;
    this.itemToDelete = null;
  }

  loescheAussageDirectly(aussage: Aussage): void {
    this.aussageService.loescheAussage(aussage.id).subscribe({
      next: () => {

        this.aussagen = this.aussagen.filter(a => a.id !== aussage.id);


        if (this.aussagen.length === 0) {
          this.isDeleting = false;
        }
      },
      error: (err) => {
        console.error('Fehler beim Loeschen der Aussage:', err);

      }
    });
  }


  deleteAussage(aussage: Aussage): void {
    this.confirmDelete(aussage);
  }

}

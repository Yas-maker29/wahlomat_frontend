import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.scss']
})
export class AdminComponent {
  adminEmail: string = 'admin.max@wahlomat.de'; // Dummy-E-Mail
  adminName: string = 'Max Mustermann'; // Dummy-Name

  constructor(private router: Router) {}

  goToAussagen(): void {
    this.router.navigate(['/admin/aussagen']);
  }
}

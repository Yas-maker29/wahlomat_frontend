import { Component } from '@angular/core';
import { Navbar } from '../../shared/components/navbar/navbar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-yes-navbar',
  imports: [Navbar, RouterOutlet],
  templateUrl: './yes-navbar.html',
  styleUrl: './yes-navbar.scss',
})
export class YesNavbar {}

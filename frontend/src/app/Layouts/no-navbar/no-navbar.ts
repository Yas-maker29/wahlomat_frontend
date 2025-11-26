import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-no-navbar',
  imports: [RouterOutlet],
  templateUrl: './no-navbar.html',
  styleUrl: './no-navbar.scss',
})
export class NoNavbar {}

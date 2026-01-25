import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminKandidatenProfil } from './admin-kandidaten-profil';

describe('AdminKandidatenProfil', () => {
  let component: AdminKandidatenProfil;
  let fixture: ComponentFixture<AdminKandidatenProfil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminKandidatenProfil]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminKandidatenProfil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminKandidatenListe } from './admin-kandidaten-liste';

describe('AdminKandidatenListe', () => {
  let component: AdminKandidatenListe;
  let fixture: ComponentFixture<AdminKandidatenListe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminKandidatenListe]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminKandidatenListe);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAussagen } from './admin-aussagen';

describe('AdminAussagen', () => {
  let component: AdminAussagen;
  let fixture: ComponentFixture<AdminAussagen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAussagen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminAussagen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

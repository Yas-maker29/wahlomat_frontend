import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoNavbar } from './no-navbar';

describe('NoNavbar', () => {
  let component: NoNavbar;
  let fixture: ComponentFixture<NoNavbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoNavbar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoNavbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

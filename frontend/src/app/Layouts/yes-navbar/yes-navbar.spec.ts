import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YesNavbar } from './yes-navbar';

describe('YesNavbar', () => {
  let component: YesNavbar;
  let fixture: ComponentFixture<YesNavbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YesNavbar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YesNavbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

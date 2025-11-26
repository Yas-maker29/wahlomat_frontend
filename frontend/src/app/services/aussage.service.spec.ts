import { TestBed } from '@angular/core/testing';

import { AussageService } from './aussage.service';

describe('AussageService', () => {
  let service: AussageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AussageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

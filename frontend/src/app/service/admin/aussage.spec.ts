import { TestBed } from '@angular/core/testing';

import { Aussage } from './aussage';

describe('Aussage', () => {
  let service: Aussage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Aussage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

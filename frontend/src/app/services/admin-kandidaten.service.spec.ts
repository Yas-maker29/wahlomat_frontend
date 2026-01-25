import { TestBed } from '@angular/core/testing';

import { AdminKandidatenService } from './admin-kandidaten.service';

describe('AdminKandidatenService', () => {
  let service: AdminKandidatenService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminKandidatenService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

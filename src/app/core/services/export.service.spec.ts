import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExportService } from './export.service';

describe('ExportService', () => {
  let service: ExportService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ExportService],
    });
    service = TestBed.inject(ExportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should download file from URL', () => {
    const mockBlob = new Blob(['test'], { type: 'application/vnd.ms-excel' });
    const url = '/api/exports/test';

    service.downloadFile(url, 'test.xlsx').subscribe((blob) => {
      expect(blob).toEqual(mockBlob);
    });

    const req = httpMock.expectOne(request => request.url.includes('/api/exports/test'));
    expect(req.request.method).toBe('GET');
    req.flush(mockBlob);
  });

  it('should trigger download with correct filename', () => {
    const blob = new Blob(['test']);
    const filename = 'test-file.xlsx';

    spyOn(window.URL, 'createObjectURL').and.returnValue('blob:mock-url');
    spyOn(window.URL, 'revokeObjectURL');

    service.triggerDownload(blob, filename);

    expect(window.URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('should complete export and download workflow', () => {
    const mockBlob = new Blob(['test'], { type: 'application/vnd.ms-excel' });
    const url = '/api/exports/period';

    service.exportAndDownload(url, 'report.xlsx').subscribe((blob) => {
      expect(blob).toEqual(mockBlob);
    });

    const req = httpMock.expectOne(request => request.url.includes('/api/exports/period'));
    req.flush(mockBlob);
  });
});

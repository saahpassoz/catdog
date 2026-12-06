import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { UploadService } from './upload.service';

describe('UploadService', () => {
  let service: UploadService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UploadService]
    });
    service = TestBed.inject(UploadService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should upload image blob as multipart/form-data to POST /api/uploads', () => {
    const blob = new Blob(['fake-image'], { type: 'image/jpeg' });
    let uploadedUrl = '';

    service.uploadImage(blob, 'bento.jpg').subscribe((res) => {
      uploadedUrl = res.url;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/uploads`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    req.flush({ url: 'http://localhost:5044/uploads/bento.jpg' });

    expect(uploadedUrl).toBe('http://localhost:5044/uploads/bento.jpg');
  });
});

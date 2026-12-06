import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UploadResponseDto } from '../models';

export interface ProcessedImageResult {
  blob: Blob;
  previewUrl: string;
  filename: string;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  constructor(private readonly http: HttpClient) {}

  uploadImage(file: Blob | File, filename = 'foto.jpg'): Observable<UploadResponseDto> {
    const formData = new FormData();
    const resolvedName = file instanceof File && file.name ? file.name : filename;
    formData.append('file', file, resolvedName);
    return this.http.post<UploadResponseDto>(`${environment.apiUrl}/uploads`, formData);
  }

  compressImage(file: File, maxSize: number, quality = 0.78): Promise<ProcessedImageResult> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Erro ao ler imagem'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Erro ao carregar imagem'));
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          if (width > maxSize || height > maxSize) {
            if (width >= height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          const safeName = `${(file.name || 'foto').replace(/\.[^.]+$/, '')}.jpg`;

          if (!ctx) {
            resolve({ blob: file, previewUrl: String(reader.result), filename: file.name || safeName });
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const previewUrl = canvas.toDataURL('image/jpeg', quality);
          canvas.toBlob(
            (blob) => {
              resolve({
                blob: blob ?? file,
                previewUrl,
                filename: safeName
              });
            },
            'image/jpeg',
            quality
          );
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }
}

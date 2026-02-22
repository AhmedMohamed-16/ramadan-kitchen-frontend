// src/app/core/services/export.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ExportService {
  private http = inject(HttpClient);

  /**
   * Download a file from the given URL
   * @param url The API endpoint that returns a Blob
   * @param filename The name to save the file as
   */
  downloadFile(url: string, filename: string): Observable<Blob> {
    return this.http.get(url, { responseType: 'blob' });
  }

  /**
   * Trigger browser download of a blob
   * Handles file creation, download trigger, and cleanup
   */
  triggerDownload(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Complete export: download from API and trigger browser download
   */
  exportAndDownload(url: string, filename: string): Observable<Blob> {
    return this.downloadFile(url, filename);
  }
}

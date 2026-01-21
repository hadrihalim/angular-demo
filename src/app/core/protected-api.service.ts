import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProtectedApiService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  all() {
    return this.http.get(`${this.base}/api/test/all`, {
      withCredentials: true
    });
  }

  user() {
    return this.http.get(`${this.base}/api/test/user`, {
      withCredentials: true
    });
  }

  mod() {
    return this.http.get(`${this.base}/api/test/mod`, {
      withCredentials: true
    });
  }

  admin() {
    return this.http.get(`${this.base}/api/test/admin`, {
      withCredentials: true,
      responseType: 'text'
    });
  }
}

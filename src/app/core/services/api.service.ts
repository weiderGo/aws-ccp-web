import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiRequest, ApiResponse, TranRs } from '../models/api.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // FIX: Explicitly type injected service to resolve type inference issues.
  private http: HttpClient = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Generate a unique transaction sequence ID
   */
  private generateTxnSeq(): string {
    return `${Date.now()}${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * POST request with MWHEADER/TRANRQ wrapper
   */
  post<T, R>(endpoint: string, msgId: string, data: T): Observable<TranRs<R>> {
    const url = `${this.baseUrl}/${endpoint}`;

    const requestBody: ApiRequest<T> = {
      MWHEADER: {
        MSGID: msgId,
        TXNSEQ: this.generateTxnSeq(),
      },
      TRANRQ: data,
    };

    return this.http.post<ApiResponse<R>>(url, requestBody).pipe(
      // FIX: Explicitly type the response to resolve a type inference issue where it was being treated as 'unknown'.
      map((response: ApiResponse<R>) => response.TRANRS)
    );
  }

  /**
   * GET request - returns raw API response with TRANRS wrapper
   * The authInterceptor will automatically attach Bearer token
   */
  get<R>(endpoint: string, msgId: string, params?: Record<string, string>): Observable<TranRs<R>> {
    const url = `${this.baseUrl}/${endpoint}`;

    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        httpParams = httpParams.set(key, params[key]);
      });
    }

    return this.http.get<ApiResponse<R>>(url, { params: httpParams }).pipe(
      map((response: ApiResponse<R>) => response.TRANRS)
    );
  }
}

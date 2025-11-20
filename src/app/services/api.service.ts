import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Photo } from '../models/photo.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/photos';
  private localStorageKey = 'photos-data';
  private maxRecords = 10;

  constructor(private http: HttpClient) { }

  getPhotos(): Observable<Photo[]> {
    const localData = localStorage.getItem(this.localStorageKey);
    if (localData) {
      const photos: Photo[] = JSON.parse(localData);
      return of(photos.slice(0, this.maxRecords));
    }

    return this.http.get<Photo[]>(this.apiUrl).pipe(
      map(photos => photos.slice(0, this.maxRecords)),
      tap(photos => {
        localStorage.setItem(this.localStorageKey, JSON.stringify(photos));
      })
    );
  }

  getPhoto(id: number): Observable<Photo> {
    const localData = localStorage.getItem(this.localStorageKey);
    if (localData) {
      const photos: Photo[] = JSON.parse(localData);
      const photo = photos.find(p => p.id === id);
      if (photo) {
        return of(photo);
      }
    }
    return this.http.get<Photo>(`${this.apiUrl}/${id}`);
  }

  createPhoto(photo: Photo): Observable<Photo> {
    const localData = localStorage.getItem(this.localStorageKey);
    let photos: Photo[] = localData ? JSON.parse(localData) : [];

    const newId = photos.length > 0 ? Math.max(...photos.map(p => p.id)) + 1 : 1;
    const newPhoto: Photo = {
      ...photo,
      id: newId
    };

    photos.unshift(newPhoto);
    
    if (photos.length > this.maxRecords) {
      photos = photos.slice(0, this.maxRecords);
    }
    
    localStorage.setItem(this.localStorageKey, JSON.stringify(photos));
    return of(newPhoto);
  }

  updatePhoto(photo: Photo): Observable<Photo> {
    const localData = localStorage.getItem(this.localStorageKey);
    let photos: Photo[] = localData ? JSON.parse(localData) : [];

    const index = photos.findIndex(p => p.id === photo.id);
    if (index !== -1) {
      photos[index] = photo;
      localStorage.setItem(this.localStorageKey, JSON.stringify(photos));
    }

    return of(photo);
  }

  deletePhoto(id: number): Observable<void> {
    const localData = localStorage.getItem(this.localStorageKey);
    let photos: Photo[] = localData ? JSON.parse(localData) : [];

    photos = photos.filter(p => p.id !== id);
    localStorage.setItem(this.localStorageKey, JSON.stringify(photos));

    return of(void 0);
  }

  clearLocalData(): void {
    localStorage.removeItem(this.localStorageKey);
  }
}
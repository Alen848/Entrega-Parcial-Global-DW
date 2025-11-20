import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Photo } from '../../models/photo.model';

@Component({
  selector: 'app-photo-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './photo-list.component.html',
  styleUrls: ['./photo-list.component.css']
})
export class PhotoListComponent implements OnInit {
  photos: Photo[] = [];
  newPhoto: Photo = { albumId: 1, id: 0, title: '', url: '', thumbnailUrl: '' };
  editingPhoto: Photo | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadPhotos();
  }

  loadPhotos(): void {
    this.apiService.getPhotos().subscribe(photos => {
      this.photos = photos;
    });
  }

  addPhoto(): void {
    if (this.newPhoto.title.trim() && this.newPhoto.thumbnailUrl.trim()) {
      this.apiService.createPhoto(this.newPhoto).subscribe(photo => {
        this.photos.unshift(photo);
        this.resetNewPhotoForm();
      });
    }
  }

  editPhoto(photo: Photo): void {
    this.editingPhoto = { ...photo };
  }

  updatePhoto(): void {
    if (this.editingPhoto) {
      this.apiService.updatePhoto(this.editingPhoto).subscribe(updatedPhoto => {
        const index = this.photos.findIndex(p => p.id === updatedPhoto.id);
        if (index !== -1) {
          this.photos[index] = updatedPhoto;
        }
        this.cancelEdit();
      });
    }
  }

  deletePhoto(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta foto?')) {
      this.apiService.deletePhoto(id).subscribe(() => {
        this.photos = this.photos.filter(photo => photo.id !== id);
      });
    }
  }

  cancelEdit(): void {
    this.editingPhoto = null;
  }

  private resetNewPhotoForm(): void {
    this.newPhoto = { 
      albumId: 1, 
      id: 0, 
      title: '', 
      url: '', 
      thumbnailUrl: '' 
    };
  }
}
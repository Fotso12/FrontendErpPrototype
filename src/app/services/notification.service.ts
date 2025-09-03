import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private snackBar: MatSnackBar) { }

  success(msg: string) {
    this.snackBar.open(msg, 'OK',
      {
        duration: 4000, panelClass: ['success'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      }
    );
  }

  error(msg: string) {
    this.snackBar.open(msg, 'Fermer',
      {
        duration: 4000, panelClass: ['error'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      }
    );
  }

}

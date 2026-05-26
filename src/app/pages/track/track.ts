import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-track',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './track.html',
  styleUrls: ['./track.css']
})

export class Track implements OnInit {

  trackingNumber: string = '';

  complaint: any = null;

  notFound = false;

  // REOPEN FEATURE
  showReopenBox = false;

  reopenReason = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {

    this.route.params.subscribe(params => {

      this.trackingNumber = params['id'];

      this.loadComplaint();

    });

  }

  // LOAD COMPLAINT
  loadComplaint() {

    const data = JSON.parse(
      localStorage.getItem('complaints') || '[]'
    );

    const found = data.find(
      (c: any) =>
        c.trackingNumber === this.trackingNumber
    );

    if (found) {

      this.complaint = {

        ...found,

        fullName:
          found.fullName ||
          found.name ||
          'Guest'

      };

      this.notFound = false;

    } else {

      this.complaint = null;

      this.notFound = true;
    }
  }

  // STATUS COLORS
  getStatusClass(status: string) {

    switch(status){

      case 'Pending':
        return 'pending';

      case 'In Progress':
        return 'progress';

      case 'Resolved':
        return 'resolved';

      case 'Reopened':
        return 'reopened';

      default:
        return 'pending';
    }
  }

  // REOPEN COMPLAINT
reopenComplaint() {

  if (!this.reopenReason.trim()) {

    alert('Please provide a reason.');

    return;
  }

  const data = JSON.parse(
    localStorage.getItem('complaints') || '[]'
  );

  const index = data.findIndex(
    (c: any) =>
      c.trackingNumber === this.trackingNumber
  );

  if (index !== -1) {

    // CREATE HISTORY ARRAY
    if (!data[index].reopenHistory) {

      data[index].reopenHistory = [];
    }

    // SAVE HISTORY
    data[index].reopenHistory.push({

      previousStatus:
        data[index].status,

      previousResolution:
        data[index].resolution ||
        'No resolution provided',

      dissatisfactionReason:
        this.reopenReason,

      reopenedAt:
        new Date().toISOString()

    });

    // IMPORTANT:
    // ONLY UPDATE THESE FIELDS
    // DO NOT REPLACE OBJECT

    data[index].status = 'Reopened';

    data[index].resolution =
      'Complaint reopened by client';

    data[index].reopened = true;

    data[index].reopenedAt =
      new Date().toISOString();

    // SAVE BACK
    localStorage.setItem(
      'complaints',
      JSON.stringify(data)
    );

    // RELOAD
    this.loadComplaint();

    // RESET
    this.showReopenBox = false;

    this.reopenReason = '';

    alert(
      'Complaint reopened successfully.'
    );
  }
}

  // BACK
  goBack() {

    window.history.back();

  }

  // HOME
  goHome() {

    this.router.navigate(['/']);

  }

  goToReopen() {

  this.router.navigate([
    '/reopen',
    this.trackingNumber
  ]);

}

}
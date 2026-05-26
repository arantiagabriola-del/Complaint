import { Component, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reopen',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './reopen.html',
  styleUrls: ['./reopen.css']
})

export class Reopen implements OnInit {

  reopenForm!: FormGroup;

  trackingNumber = '';

  complaint: any = null;

  selectedFile: any = null;

  success = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {

    this.trackingNumber =
      this.route.snapshot.params['id'];

    const data = JSON.parse(
      localStorage.getItem('complaints') || '[]'
    );

    this.complaint = data.find(
      (c: any) =>
        c.trackingNumber === this.trackingNumber
    );

    this.reopenForm = this.fb.group({

      mobile: [
        '',
        Validators.required
      ],

      reason: [
        '',
        Validators.required
      ]

    });

  }

  // FILE
  onFileSelected(event: any) {

    const file =
      event.target.files[0];

    if (!file) return;

    const reader =
      new FileReader();

    reader.onload = () => {

      this.selectedFile =
        reader.result;

    };

    reader.readAsDataURL(file);
  }

  // SUBMIT REOPEN
 // SUBMIT REOPEN
submitReopen() {

  if (this.reopenForm.invalid) {

    alert('Please complete the form.');

    return;
  }

  const mobile =
    this.reopenForm.value.mobile;

  // VERIFY MOBILE
  if (mobile !== this.complaint.mobile) {

    alert('Mobile number does not match.');

    return;
  }

  const data = JSON.parse(
    localStorage.getItem('complaints') || '[]'
  );

  const index = data.findIndex(
    (c: any) =>
      c.trackingNumber === this.trackingNumber
  );

  if (index === -1) return;

  // KEEP OLD DATA
  const oldComplaint = data[index];

  // CREATE HISTORY
  if (!oldComplaint.reopenHistory) {

    oldComplaint.reopenHistory = [];
  }

  oldComplaint.reopenHistory.push({

    previousStatus:
      oldComplaint.status,

    previousResolution:
      oldComplaint.resolution || 'No resolution',

    dissatisfactionReason:
      this.reopenForm.value.reason,

    reopenedAt:
      new Date().toISOString()

  });

  // UPDATE STATUS
  oldComplaint.status = 'Reopened';

  oldComplaint.resolution =
    'Complaint reopened by customer';

  oldComplaint.reopenReason =
    this.reopenForm.value.reason;

  oldComplaint.reopenedAt =
    new Date().toISOString();

  // NEW PHOTO
  if (this.selectedFile) {

    oldComplaint.reopenAttachment =
      this.selectedFile;
  }

  // SAVE
  data[index] = oldComplaint;

  localStorage.setItem(
    'complaints',
    JSON.stringify(data)
  );

  this.success = true;

  alert(
    'Complaint reopened successfully.'
  );

  this.router.navigate([
    '/track',
    this.trackingNumber
  ]);
}

// BACK BUTTON
goBack() {

  window.history.back();

}
}
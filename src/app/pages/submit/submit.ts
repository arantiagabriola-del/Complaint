import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormGroup
} from '@angular/forms';

import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-submit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './submit.html',
  styleUrls: ['./submit.css']
})

export class Submit implements OnInit {

  complaintForm!: FormGroup;

  submitted = false;

  success = false;

  trackingNumber = '';

  isGuest = true;

  isAnonymous = false;

  noContactProvided = false;

  selectedFile: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit() {

    this.complaintForm = this.fb.group({

      name: [''],

      email: ['', Validators.email],

      mobile: [''],

      category: ['', Validators.required],

      priority: ['LOW', Validators.required],

      description: ['', Validators.required]

    });

  }

  // GENERATE TRACKING NUMBER
  generateTracking(): string {

    const data = JSON.parse(
      localStorage.getItem('complaints') || '[]'
    );

    const count = data.length + 1;

    return `TRK-${count.toString().padStart(6, '0')}`;
  }

  // FILE UPLOAD
  onFileSelected(event: any) {

    const file = event.target.files[0];

    if (!file) return;

    // LIMIT FILE SIZE
    if (file.size > 2 * 1024 * 1024) {

      alert('Image must be below 2MB');

      return;
    }

    const reader = new FileReader();

    reader.onload = (e: any) => {

      const img = new Image();

      img.src = e.target.result;

      img.onload = () => {

        const canvas =
          document.createElement('canvas');

        const MAX_WIDTH = 800;

        let width = img.width;
        let height = img.height;

        // RESIZE
        if (width > MAX_WIDTH) {

          height *= MAX_WIDTH / width;

          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx =
          canvas.getContext('2d');

        ctx?.drawImage(
          img,
          0,
          0,
          width,
          height
        );

        // SAVE COMPRESSED IMAGE
        this.selectedFile =
          canvas.toDataURL(
            'image/jpeg',
            0.7
          );

        console.log(
          'Compressed image saved successfully'
        );
      };
    };

    reader.readAsDataURL(file);
  }

  // SUBMIT
  onSubmit() {

    this.submitted = true;

    const email =
      this.complaintForm.value.email;

    const mobile =
      this.complaintForm.value.mobile;

    // REQUIRE CONTACT
    if (!email && !mobile) {

      this.noContactProvided = true;

      return;
    }

    this.noContactProvided = false;

    // VALIDATION
    if (this.complaintForm.invalid) return;

    // TRACKING NUMBER
    this.trackingNumber =
      this.generateTracking();

    // COMPLAINT OBJECT
const complaint = {

  id: Date.now(),

  trackingNumber:
    this.trackingNumber,

  fullName: this.isAnonymous
    ? 'Anonymous User'
    : this.complaintForm.value.name || 'Guest',

  anonymous:
    this.isAnonymous,

  guest:
    this.isGuest,

  email:
    this.complaintForm.value.email
    ? this.complaintForm.value.email
    : 'N/A',

  mobile:
    this.complaintForm.value.mobile
    ? this.complaintForm.value.mobile
    : 'N/A',

  category:
    this.complaintForm.value.category,

  priority:
    this.complaintForm.value.priority,

  description:
    this.complaintForm.value.description,

  attachment:
    this.selectedFile || null,

  createdAt:
    new Date().toISOString(),

  status:
    'Pending',

  resolution:
    '',

  reopenHistory: []

};

    console.log('SAVED:', complaint);

    // SAVE
    const data = JSON.parse(
      localStorage.getItem('complaints') || '[]'
    );

    data.push(complaint);

    localStorage.setItem(
      'complaints',
      JSON.stringify(data)
    );

    // SUCCESS
    this.success = true;

    // RESET FORM
    this.complaintForm.reset({

      priority: 'LOW'

    });

    this.selectedFile = null;

    this.isGuest = true;

    this.isAnonymous = false;

    this.submitted = false;
  }

  // LOGIN
  goToLogin() {

    this.router.navigate(['/login']);

  }

  // TRACK PAGE
  goToTrack() {

    this.router.navigate([
      '/track',
      this.trackingNumber
    ]);

  }

  // BACK
  goBack() {

    window.history.back();

  }

}
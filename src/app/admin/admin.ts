import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import { User } from '../models/user.model';

import { UserComponent } from '../user/user';

interface Complaint {

  id?: number;

  fullName?: string;

  name?: string;

  email: string;

  mobile?: string;

  category: string;

  description: string;

  date: string;

  status: string;

  trackingNumber?: string;

  priority?: string;

  assignedTo?: string;

  escalated?: boolean;

  attachment?: any;

  resolution?: string;

  resolutionAttachment?: any;

  createdAt?: string;

  reopenedAt?: string;

  reopenAttachment?: any;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UserComponent
  ],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})

export class Admin implements OnInit {

  platformId = inject(PLATFORM_ID);

  complaints: Complaint[] = [];

  filteredComplaints: Complaint[] = [];

  users: User[] = [];

  totalUsers = 0;

  pendingComplaints = 0;

  resolvedComplaints = 0;

  inProgressCount = 0;

  totalComplaints = 0;

  searchTerm = '';

  categoryFilter = 'All';

  statusFilter = 'All';

  activeSection = 'dashboard';

  adminProfile = {

    fullName: '',

    email: ''

  };

  newPassword = '';

  selectedResolutionPhoto: any = null;

  categoryStats: any[] = [];

  trendStats: any[] = [];

  recentComplaints: Complaint[] = [];

  statusStats: any[] = [];

  constructor(private router: Router) {}

  ngOnInit() {

    this.checkAccess();

    this.initializeAdmin();

    this.loadData();
  }

  setSection(section: string) {

    this.activeSection = section;
  }

  checkAccess() {

    if (!isPlatformBrowser(this.platformId)) return;

    const user = JSON.parse(
      localStorage.getItem('currentUser') || 'null'
    );

    if (!user || user.role !== 'admin') {

      alert('Access denied');

      this.router.navigate(['/login']);
    }
  }

  initializeAdmin() {

    const users = JSON.parse(
      localStorage.getItem('users') || '[]'
    );

    const adminExists =
      users.some((u: any) => u.role === 'admin');

    if (!adminExists) {

      users.push({

        id: 1,

        fullName: 'System Administrator',

        email: 'admin@bryztoff.com',

        password: 'admin123',

        role: 'admin'
      });

      localStorage.setItem(
        'users',
        JSON.stringify(users)
      );
    }
  }

  loadData() {

    const storedUsers = JSON.parse(
      localStorage.getItem('users') || '[]'
    );

    const storedComplaints = JSON.parse(
      localStorage.getItem('complaints') || '[]'
    );

    this.users = storedUsers;

    this.complaints = storedComplaints.map(
      (c: any, index: number) => ({

        id: c.id || index + 1,

        fullName:
          c.fullName ||
          c.name ||
          'Guest',

        email:
          c.email || 'N/A',

        mobile:
          c.mobile || 'N/A',

        category:
          c.category,

        description:
          c.description,

        date:
          c.date || c.createdAt,

        createdAt:
          c.createdAt || c.date,

        status:
          this.formatStatus(c.status),

        trackingNumber:
          c.trackingNumber || 'TRK-000000',

        priority:
          c.priority || 'Low',

        assignedTo:
          c.assignedTo || 'Unassigned',

        escalated:
          c.escalated || false,

        attachment:
          c.attachment || '',

        resolution:
          c.resolution || '',

        resolutionPhoto:
          c.resolutionPhoto || '',

        reopenHistory:
          c.reopenHistory || []

      })
    );

    this.filteredComplaints = [...this.complaints];

    this.calculateStats();

    this.applyFilters();
  }

  formatStatus(status: string): string {

    if (!status) return 'Pending';

    const s = status.toLowerCase();

    if (s.includes('progress'))
      return 'In Progress';

    if (s.includes('resolve'))
      return 'Resolved';

    if (s.includes('reopen'))
      return 'Reopened';

    return 'Pending';
  }

  applyFilters() {

    this.filteredComplaints =
      this.complaints.filter(c => {

        const search =
          this.searchTerm.toLowerCase();

        const matchSearch =

          (c.fullName || '')
            .toLowerCase()
            .includes(search)

          ||

          (c.email || '')
            .toLowerCase()
            .includes(search)

          ||

          (c.trackingNumber || '')
            .toLowerCase()
            .includes(search);

        const matchCategory =

          this.categoryFilter === 'All'

          ||

          c.category === this.categoryFilter;

        const matchStatus =

          this.statusFilter === 'All'

          ||

          c.status === this.statusFilter;

        return (
          matchSearch &&
          matchCategory &&
          matchStatus
        );
      });
  }

  updateStatus(
    id: number | undefined,
    status: string
  ) {

    const complaint =
      this.complaints.find(c => c.id === id);

    if (!complaint) return;

    complaint.status = status;

    localStorage.setItem(
      'complaints',
      JSON.stringify(this.complaints)
    );

    this.loadData();
  }

  updatePriority(
    id: number | undefined,
    priority?: string
  ) {

    const complaint =
      this.complaints.find(c => c.id === id);

    if (!complaint) return;

    complaint.priority = priority;

    localStorage.setItem(
      'complaints',
      JSON.stringify(this.complaints)
    );

    this.loadData();
  }

  assignComplaint(
    id: number | undefined,
    dept?: string
  ) {

    const complaint =
      this.complaints.find(c => c.id === id);

    if (!complaint) return;

    complaint.assignedTo = dept;

    localStorage.setItem(
      'complaints',
      JSON.stringify(this.complaints)
    );

    this.loadData();
  }

  // =====================
// RESOLUTION PHOTO
// =====================
onResolutionFileSelected(
  event: any,
  complaint: any
) {

  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {

    complaint.resolutionAttachment =
      reader.result;

  };

  reader.readAsDataURL(file);
}

// =====================
// SAVE COMPLAINT UPDATE
// =====================
saveComplaintUpdate(c: any) {

  const data = JSON.parse(
    localStorage.getItem('complaints') || '[]'
  );

  const index = data.findIndex(
    (x: any) =>
      x.trackingNumber === c.trackingNumber
  );

  if (index === -1) return;

  // KEEP OLD DATA
  data[index] = {

    ...data[index],

    status: c.status,

    priority: c.priority,

    assignedTo: c.assignedTo,

    resolution: c.resolution,

    resolutionAttachment:
      c.resolutionAttachment ||

      data[index].resolutionAttachment
  };

  // AUTO DATE WHEN RESOLVED
  if (c.status === 'Resolved') {

    data[index].resolvedAt =
      new Date().toISOString();
  }

  localStorage.setItem(
    'complaints',
    JSON.stringify(data)
  );

  alert('Complaint updated.');

  this.loadData();
}

  onResolutionPhoto(
    event: any,
    complaint: any
  ) {

    const file =
      event.target.files[0];

    if (!file) return;

    const reader =
      new FileReader();

    reader.onload = () => {

      complaint.resolutionPhoto =
        reader.result;

    };

    reader.readAsDataURL(file);
  }

  resolveComplaint(complaint: any) {

    complaint.status = 'Resolved';

    localStorage.setItem(
      'complaints',
      JSON.stringify(this.complaints)
    );

    alert('Complaint resolved.');

    this.loadData();
  }

  calculateStats() {

    this.totalUsers =
      this.users.filter(
        u => u.role === 'user'
      ).length;

    this.pendingComplaints =
      this.complaints.filter(
        c => c.status === 'Pending'
      ).length;

    this.resolvedComplaints =
      this.complaints.filter(
        c => c.status === 'Resolved'
      ).length;

    this.inProgressCount =
      this.complaints.filter(
        c => c.status === 'In Progress'
      ).length;

    this.totalComplaints =
      this.complaints.length;
  }

  exportComplaints() {

    const headers = [
      'Tracking',
      'Name',
      'Email',
      'Status'
    ];

    const rows =
      this.complaints.map(c => [

        c.trackingNumber,

        c.fullName,

        c.email,

        c.status
      ]);

    const csv =
      [headers, ...rows]
      .map(r => r.join(','))
      .join('\n');

    const blob = new Blob(
      [csv],
      { type: 'text/csv' }
    );

    const link =
      document.createElement('a');

    link.href =
      URL.createObjectURL(blob);

    link.download = 'report.csv';

    link.click();
  }

  saveProfile() {

    alert('Profile updated');
  }

  changePassword() {

    alert('Password updated');

    this.newPassword = '';
  }

  clearComplaints() {

    localStorage.removeItem('complaints');

    this.loadData();
  }

  resetUsers() {

    localStorage.removeItem('users');

    this.initializeAdmin();

    this.loadData();
  }

  logout() {

    localStorage.removeItem('currentUser');

    this.router.navigate(['/login']);
  }
}
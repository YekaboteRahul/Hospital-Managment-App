export interface Doctor {
  id: string;
  name: string;
  department: string;
  specialty: string;
  qualifications: string;
  experienceYears: number;
  consultationFee: number;
  rating: number;
  reviewCount: number;
  availableDays: string;
  availableHours: string;
  image: string;
  bio: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
  headOfDept: string;
  phoneExtension: string;
  bedCapacity: number;
  services: string[];
}

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
export type VisitType = 'in-person' | 'video';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  doctorId: string;
  doctorName: string;
  doctorDepartment: string;
  date: string;
  timeSlot: string;
  type: VisitType;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookedSlot {
  id: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  appointmentId: string;
  status: 'confirmed' | 'rescheduled';
}

export type ReportCategory = 'Lab Test' | 'Radiology' | 'Prescription' | 'Cardiology' | 'Discharge Summary';
export type ReportStatus = 'Normal' | 'Follow-up Required' | 'Critical';

export interface MedicalReport {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  category: ReportCategory;
  doctorName: string;
  date: string;
  fileUrl?: string;
  fileName: string;
  fileSize: string;
  findingsSummary: string;
  status: ReportStatus;
  createdAt: string;
}

export interface VitalReading {
  id: string;
  patientId: string;
  recordedDate: string;
  systolic: number;
  diastolic: number;
  heartRate: number;
  glucose?: number;
  weightKg?: number;
  notes?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'admin';
  phone?: string;
  bloodGroup?: string;
  allergies?: string;
  emergencyContact?: string;
  createdAt: string;
  updatedAt?: string;
}

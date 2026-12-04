import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/errors';
import { Doctor, Department, Appointment, MedicalReport, VitalReading, BookedSlot } from '../types';
import { INITIAL_DEPARTMENTS, INITIAL_DOCTORS } from '../data/initialData';

export function makeSlotId(doctorId: string, date: string, timeSlot: string): string {
  const cleanDoc = doctorId.replace(/[^a-zA-Z0-9_-]/g, '');
  const cleanDate = date.replace(/[^a-zA-Z0-9_-]/g, '');
  const cleanSlot = timeSlot.replace(/[^a-zA-Z0-9]/g, '');
  return `${cleanDoc}_${cleanDate}_${cleanSlot}`;
}

// Fetch all doctors from Firestore (with fallback to INITIAL_DOCTORS if empty)
export async function getDoctorsList(): Promise<Doctor[]> {
  try {
    const colRef = collection(db, 'doctors');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_DOCTORS;
    }
    // Map Firestore doctors and ensure bundled local portraits override legacy external URLs
    const localImageMap = new Map(INITIAL_DOCTORS.map((d) => [d.id, d.image]));
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data() as Doctor;
      const safeImage =
        data.image && data.image.includes('unsplash.com')
          ? localImageMap.get(docSnap.id) ?? ''
          : data.image ?? localImageMap.get(docSnap.id) ?? '';
      return { ...data, id: docSnap.id, image: safeImage };
    });
  } catch (error) {
    console.warn('Could not read doctors from Firestore, using initial dataset:', error);
    return INITIAL_DOCTORS;
  }
}

// Fetch all departments
export async function getDepartmentsList(): Promise<Department[]> {
  try {
    const colRef = collection(db, 'departments');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_DEPARTMENTS;
    }
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as Department));
  } catch (error) {
    console.warn('Could not read departments from Firestore, using initial dataset:', error);
    return INITIAL_DEPARTMENTS;
  }
}

// Fetch booked slots for a specific doctor
export async function getDoctorBookedSlots(doctorId: string): Promise<BookedSlot[]> {
  try {
    const q = query(collection(db, 'bookedSlots'), where('doctorId', '==', doctorId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as BookedSlot));
  } catch (error) {
    console.warn('Could not fetch booked slots:', error);
    return [];
  }
}

// Create new appointment atomically with PII-free bookedSlot lock
export async function createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<string> {
  const appointmentsCol = collection(db, 'appointments');
  const newAppointmentRef = doc(appointmentsCol);
  const slotId = makeSlotId(appointment.doctorId, appointment.date, appointment.timeSlot);
  const slotRef = doc(db, 'bookedSlots', slotId);

  const now = new Date().toISOString();
  const payload = {
    ...appointment,
    createdAt: now,
    updatedAt: now
  };

  try {
    const batch = writeBatch(db);
    batch.set(newAppointmentRef, payload);
    batch.set(slotRef, {
      doctorId: appointment.doctorId,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      appointmentId: newAppointmentRef.id,
      status: 'confirmed'
    });
    await batch.commit();
    return newAppointmentRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'appointments');
  }
}

// Update appointment status (releasing slot lock if cancelled)
export async function updateAppointmentStatus(appointmentId: string, status: Appointment['status'], notes?: string): Promise<void> {
  const docRef = doc(db, 'appointments', appointmentId);
  const payload: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString()
  };
  if (notes !== undefined) {
    payload.notes = notes;
  }

  try {
    const snap = await getDoc(docRef);
    const batch = writeBatch(db);
    batch.update(docRef, payload);

    if (snap.exists() && status === 'cancelled') {
      const appData = snap.data() as Appointment;
      const slotId = makeSlotId(appData.doctorId, appData.date, appData.timeSlot);
      batch.delete(doc(db, 'bookedSlots', slotId));
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointmentId}`);
  }
}

// Reschedule appointment atomically updating bookedSlots lock
export async function rescheduleAppointment(appointmentId: string, newDate: string, newTimeSlot: string): Promise<void> {
  const docRef = doc(db, 'appointments', appointmentId);
  try {
    const snap = await getDoc(docRef);
    const batch = writeBatch(db);
    batch.update(docRef, {
      date: newDate,
      timeSlot: newTimeSlot,
      status: 'rescheduled',
      updatedAt: new Date().toISOString()
    });

    if (snap.exists()) {
      const appData = snap.data() as Appointment;
      const oldSlotId = makeSlotId(appData.doctorId, appData.date, appData.timeSlot);
      const newSlotId = makeSlotId(appData.doctorId, newDate, newTimeSlot);
      if (oldSlotId !== newSlotId) {
        batch.delete(doc(db, 'bookedSlots', oldSlotId));
      }
      batch.set(doc(db, 'bookedSlots', newSlotId), {
        doctorId: appData.doctorId,
        date: newDate,
        timeSlot: newTimeSlot,
        appointmentId,
        status: 'rescheduled'
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointmentId}`);
  }
}

// Upload/Create medical report
export async function createMedicalReport(report: Omit<MedicalReport, 'id' | 'createdAt'>): Promise<string> {
  const colRef = collection(db, 'reports');
  const payload = {
    ...report,
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(colRef, payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'reports');
  }
}

// Delete a medical report
export async function deleteMedicalReport(reportId: string): Promise<void> {
  const docRef = doc(db, 'reports', reportId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reports/${reportId}`);
  }
}

// Create patient vital reading
export async function createVitalReading(reading: Omit<VitalReading, 'id' | 'createdAt'>): Promise<string> {
  const colRef = collection(db, 'vitals');
  const payload = {
    ...reading,
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(colRef, payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'vitals');
  }
}

// Delete patient vital reading
export async function deleteVitalReading(vitalId: string): Promise<void> {
  const docRef = doc(db, 'vitals', vitalId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `vitals/${vitalId}`);
  }
}

// Admin: Add or update doctor
export async function saveDoctor(doctor: Doctor): Promise<void> {
  const docRef = doc(db, 'doctors', doctor.id);
  const payload = {
    ...doctor,
    updatedAt: new Date().toISOString()
  };
  try {
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `doctors/${doctor.id}`);
  }
}

// Admin: Toggle doctor active status
export async function toggleDoctorStatus(doctorId: string, isActive: boolean): Promise<void> {
  const docRef = doc(db, 'doctors', doctorId);
  try {
    await updateDoc(docRef, { isActive, updatedAt: new Date().toISOString() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `doctors/${doctorId}`);
  }
}

// Admin: Seed initial data to Firestore
export async function seedHospitalDatabase(): Promise<{ doctorsCount: number; deptsCount: number }> {
  let doctorsCount = 0;
  let deptsCount = 0;

  for (const dept of INITIAL_DEPARTMENTS) {
    try {
      await setDoc(doc(db, 'departments', dept.id), dept);
      deptsCount++;
    } catch (e) {
      console.error('Error seeding department', dept.id, e);
    }
  }

  for (const docItem of INITIAL_DOCTORS) {
    try {
      await setDoc(doc(db, 'doctors', docItem.id), {
        ...docItem,
        createdAt: new Date().toISOString()
      });
      doctorsCount++;
    } catch (e) {
      console.error('Error seeding doctor', docItem.id, e);
    }
  }

  return { doctorsCount, deptsCount };
}

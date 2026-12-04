import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/errors';
import { Doctor, Department, Appointment, MedicalReport, VitalReading, BookedSlot } from '../types';
import { INITIAL_DEPARTMENTS, INITIAL_DOCTORS } from '../data/initialData';
import { useAuth } from './AuthContext';
import {
  getDoctorsList,
  getDepartmentsList,
  createAppointment as createAppointmentService,
  updateAppointmentStatus as updateAppointmentStatusService,
  rescheduleAppointment as rescheduleAppointmentService,
  createMedicalReport as createMedicalReportService,
  deleteMedicalReport as deleteMedicalReportService,
  createVitalReading as createVitalReadingService,
  deleteVitalReading as deleteVitalReadingService,
  saveDoctor as saveDoctorService,
  toggleDoctorStatus as toggleDoctorStatusService,
  seedHospitalDatabase as seedHospitalDatabaseService
} from '../services/hospitalService';

interface HospitalContextType {
  doctors: Doctor[];
  departments: Department[];
  userAppointments: Appointment[];
  allAppointments: Appointment[]; // For admin
  userReports: MedicalReport[];
  userVitals: VitalReading[];
  bookedSlots: BookedSlot[];
  loadingDoctors: boolean;
  loadingAppointments: boolean;
  loadingReports: boolean;
  loadingVitals: boolean;
  refreshData: () => Promise<void>;
  bookAppointment: (data: Omit<Appointment, 'id' | 'createdAt'>) => Promise<string>;
  cancelAppointment: (id: string, reason?: string) => Promise<void>;
  rescheduleAppointment: (id: string, date: string, timeSlot: string) => Promise<void>;
  updateAppointmentStatus: (id: string, status: Appointment['status'], notes?: string) => Promise<void>;
  uploadReport: (data: Omit<MedicalReport, 'id' | 'createdAt'>) => Promise<string>;
  deleteReport: (id: string) => Promise<void>;
  addVitalReading: (data: Omit<VitalReading, 'id' | 'createdAt'>) => Promise<string>;
  deleteVitalReading: (id: string) => Promise<void>;
  saveDoctor: (doctor: Doctor) => Promise<void>;
  toggleDoctorStatus: (doctorId: string, isActive: boolean) => Promise<void>;
  seedDatabase: () => Promise<{ doctorsCount: number; deptsCount: number }>;
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading: authLoading } = useAuth();

  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [userAppointments, setUserAppointments] = useState<Appointment[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [userReports, setUserReports] = useState<MedicalReport[]>([]);
  const [userVitals, setUserVitals] = useState<VitalReading[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);

  const [loadingDoctors, setLoadingDoctors] = useState<boolean>(true);
  const [loadingAppointments, setLoadingAppointments] = useState<boolean>(false);
  const [loadingReports, setLoadingReports] = useState<boolean>(false);
  const [loadingVitals, setLoadingVitals] = useState<boolean>(false);

  // Load doctors and departments from Firestore or default
  const loadCatalog = useCallback(async () => {
    setLoadingDoctors(true);
    try {
      const [fetchedDocs, fetchedDepts] = await Promise.all([
        getDoctorsList(),
        getDepartmentsList()
      ]);
      setDoctors(fetchedDocs);
      setDepartments(fetchedDepts);
    } catch (e) {
      console.error('Failed to load hospital catalog:', e);
      setDoctors(INITIAL_DOCTORS);
      setDepartments(INITIAL_DEPARTMENTS);
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Real-time listener for PII-free bookedSlots (live calendar availability)
  useEffect(() => {
    const q = query(collection(db, 'bookedSlots'), where('doctorId', '>=', ''));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const slots = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        } as BookedSlot));
        setBookedSlots(slots);
      },
      (error) => {
        console.warn('Could not subscribe to bookedSlots:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for patient appointments
  useEffect(() => {
    if (authLoading || !user) {
      setUserAppointments([]);
      return;
    }

    setLoadingAppointments(true);
    const q = query(
      collection(db, 'appointments'),
      where('patientId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const apps = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        } as Appointment));

        apps.sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());
        setUserAppointments(apps);
        setLoadingAppointments(false);
      },
      (error) => {
        setLoadingAppointments(false);
        handleFirestoreError(error, OperationType.GET, 'appointments');
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  // Real-time listener for patient reports
  useEffect(() => {
    if (authLoading || !user) {
      setUserReports([]);
      return;
    }

    setLoadingReports(true);
    const q = query(
      collection(db, 'reports'),
      where('patientId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const reps = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        } as MedicalReport));

        reps.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setUserReports(reps);
        setLoadingReports(false);
      },
      (error) => {
        setLoadingReports(false);
        handleFirestoreError(error, OperationType.GET, 'reports');
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  // Real-time listener for patient vital readings
  useEffect(() => {
    if (authLoading || !user) {
      setUserVitals([]);
      return;
    }

    setLoadingVitals(true);
    const q = query(
      collection(db, 'vitals'),
      where('patientId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        } as VitalReading));

        items.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
        setUserVitals(items);
        setLoadingVitals(false);
      },
      (error) => {
        setLoadingVitals(false);
        handleFirestoreError(error, OperationType.GET, 'vitals');
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  // Real-time listener for all appointments if user is Admin
  useEffect(() => {
    if (authLoading || !user || !isAdmin) {
      setAllAppointments([]);
      return;
    }

    const q = collection(db, 'appointments');
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const apps = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        } as Appointment));

        apps.sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());
        setAllAppointments(apps);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'appointments');
      }
    );

    return () => unsubscribe();
  }, [user, isAdmin, authLoading]);

  // Actions
  const bookAppointment = async (data: Omit<Appointment, 'id' | 'createdAt'>) => {
    return await createAppointmentService(data);
  };

  const cancelAppointment = async (id: string, reason?: string) => {
    await updateAppointmentStatusService(id, 'cancelled', reason);
  };

  const rescheduleAppointment = async (id: string, date: string, timeSlot: string) => {
    await rescheduleAppointmentService(id, date, timeSlot);
  };

  const updateAppointmentStatus = async (id: string, status: Appointment['status'], notes?: string) => {
    await updateAppointmentStatusService(id, status, notes);
  };

  const uploadReport = async (data: Omit<MedicalReport, 'id' | 'createdAt'>) => {
    return await createMedicalReportService(data);
  };

  const deleteReport = async (id: string) => {
    await deleteMedicalReportService(id);
  };

  const addVitalReading = async (data: Omit<VitalReading, 'id' | 'createdAt'>) => {
    return await createVitalReadingService(data);
  };

  const deleteVitalReading = async (id: string) => {
    await deleteVitalReadingService(id);
  };

  const saveDoctor = async (doctor: Doctor) => {
    await saveDoctorService(doctor);
    await loadCatalog();
  };

  const toggleDoctorStatus = async (doctorId: string, isActive: boolean) => {
    await toggleDoctorStatusService(doctorId, isActive);
    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, isActive } : d))
    );
  };

  const seedDatabase = async () => {
    const res = await seedHospitalDatabaseService();
    await loadCatalog();
    return res;
  };

  return (
    <HospitalContext.Provider
      value={{
        doctors,
        departments,
        userAppointments,
        allAppointments,
        userReports,
        userVitals,
        bookedSlots,
        loadingDoctors,
        loadingAppointments,
        loadingReports,
        loadingVitals,
        refreshData: loadCatalog,
        bookAppointment,
        cancelAppointment,
        rescheduleAppointment,
        updateAppointmentStatus,
        uploadReport,
        deleteReport,
        addVitalReading,
        deleteVitalReading,
        saveDoctor,
        toggleDoctorStatus,
        seedDatabase
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
};

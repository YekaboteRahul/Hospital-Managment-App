import React, { useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { DoctorDetailModal } from './components/DoctorDetailModal';
import { AppointmentReceiptModal } from './components/AppointmentReceiptModal';
import { SymptomTriageFlow } from './components/SymptomTriageFlow';
import { HomePage } from './pages/HomePage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { BookingPage } from './pages/BookingPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { AdminPanel } from './pages/AdminPanel';
import { Doctor, Appointment } from './types';

function MainApp() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [selectedDoctorForModal, setSelectedDoctorForModal] = useState<Doctor | null>(null);
  const [bookingPreselectedDocId, setBookingPreselectedDocId] = useState<string | undefined>(undefined);
  const [bookingPreselectedDeptId, setBookingPreselectedDeptId] = useState<string | undefined>(undefined);
  const [confirmedAppointmentReceipt, setConfirmedAppointmentReceipt] = useState<Appointment | null>(null);

  const handleNavigate = (tab: string, state?: unknown) => {
    if (state && typeof state === 'object') {
      const s = state as { preselectedDocId?: string; preselectedDeptId?: string };
      if (s.preselectedDocId !== undefined) setBookingPreselectedDocId(s.preselectedDocId);
      if (s.preselectedDeptId !== undefined) setBookingPreselectedDeptId(s.preselectedDeptId);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookWithDoctor = (doc: Doctor) => {
    setBookingPreselectedDocId(doc.id);
    setSelectedDoctorForModal(null);
    setCurrentTab('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookWithDepartment = (deptId: string) => {
    setBookingPreselectedDeptId(deptId);
    setBookingPreselectedDocId(undefined);
    setCurrentTab('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingSuccess = (app: Appointment) => {
    setConfirmedAppointmentReceipt(app);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        openAuthModal={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentTab === 'home' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenDoctorModal={(doc) => setSelectedDoctorForModal(doc)}
                onOpenAuthModal={() => setAuthModalOpen(true)}
              />
            )}

            {currentTab === 'departments' && (
              <DepartmentsPage
                onBookDepartment={handleBookWithDepartment}
                onViewDoctor={(doc) => setSelectedDoctorForModal(doc)}
              />
            )}

            {currentTab === 'doctors' && (
              <DoctorsPage
                onBookWithDoctor={handleBookWithDoctor}
                onOpenDoctorModal={(doc) => setSelectedDoctorForModal(doc)}
              />
            )}

            {currentTab === 'triage' && (
              <SymptomTriageFlow
                onSelectDoctorForBooking={handleBookWithDoctor}
                onSelectDeptForBooking={handleBookWithDepartment}
                onViewDoctorModal={(doc) => setSelectedDoctorForModal(doc)}
              />
            )}

            {currentTab === 'booking' && (
              <BookingPage
                initialDoctorId={bookingPreselectedDocId}
                initialDeptId={bookingPreselectedDeptId}
                onBookingSuccess={handleBookingSuccess}
                onOpenAuthModal={() => setAuthModalOpen(true)}
              />
            )}

            {currentTab === 'dashboard' && (
              <PatientDashboard
                onNavigateToBooking={() => handleNavigate('booking')}
                onOpenAuthModal={() => setAuthModalOpen(true)}
              />
            )}

            {currentTab === 'admin' && (
              <AdminPanel onNavigateHome={() => setCurrentTab('home')} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer setCurrentTab={setCurrentTab} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <DoctorDetailModal
        doctor={selectedDoctorForModal}
        onClose={() => setSelectedDoctorForModal(null)}
        onBookWithDoctor={handleBookWithDoctor}
      />

      <AppointmentReceiptModal
        appointment={confirmedAppointmentReceipt}
        onClose={() => setConfirmedAppointmentReceipt(null)}
        onGoToDashboard={() => {
          setConfirmedAppointmentReceipt(null);
          setCurrentTab('dashboard');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <HospitalProvider>
          <MainApp />
        </HospitalProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

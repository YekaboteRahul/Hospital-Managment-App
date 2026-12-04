import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  User,
  Building2,
  Video,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHospital } from '../context/HospitalContext';
import { Doctor, Appointment, VisitType } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { LiveAvailabilityCalendar } from '../components/LiveAvailabilityCalendar';

interface BookingPageProps {
  initialDoctorId?: string;
  initialDeptId?: string;
  onBookingSuccess: (appointment: Appointment) => void;
  onOpenAuthModal: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  initialDoctorId,
  initialDeptId,
  onBookingSuccess,
  onOpenAuthModal
}) => {
  const { user, userProfile } = useAuth();
  const { doctors, departments, bookedSlots, bookAppointment } = useHospital();

  const [selectedDeptId, setSelectedDeptId] = useState<string>(initialDeptId || '');
  const [selectedDocId, setSelectedDocId] = useState<string>(initialDoctorId || '');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [visitType, setVisitType] = useState<VisitType>('in-person');

  // Patient info
  const [patientName, setPatientName] = useState<string>('');
  const [patientEmail, setPatientEmail] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [patientAge, setPatientAge] = useState<string>('32');
  const [patientGender, setPatientGender] = useState<string>('Prefer not to say');
  const [reason, setReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync initial doctor/dept
  useEffect(() => {
    if (initialDoctorId) {
      setSelectedDocId(initialDoctorId);
      const doc = doctors.find((d) => d.id === initialDoctorId);
      if (doc) {
        const matchingDept = departments.find((d) =>
          doc.department.toLowerCase().includes(d.name.toLowerCase().split(' ')[0])
        );
        if (matchingDept) setSelectedDeptId(matchingDept.id);
      }
    } else if (initialDeptId) {
      setSelectedDeptId(initialDeptId);
    }
  }, [initialDoctorId, initialDeptId, doctors, departments]);

  // Sync user info if signed in
  useEffect(() => {
    if (user) {
      setPatientName(user.displayName || userProfile?.name || '');
      setPatientEmail(user.email || userProfile?.email || '');
      if (userProfile?.phone) setPatientPhone(userProfile.phone);
    }
  }, [user, userProfile]);

  // Default to first valid upcoming weekday
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (tomorrow.getDay() === 0) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const selectedDoctor: Doctor | undefined = doctors.find((d) => d.id === selectedDocId);

  const availableDoctors = doctors.filter((doc) => {
    if (!selectedDeptId) return true;
    const dept = departments.find((d) => d.id === selectedDeptId);
    if (!dept) return true;
    return (
      doc.department.toLowerCase().includes(dept.name.toLowerCase().split(' ')[0]) ||
      dept.name.toLowerCase().includes(doc.department.toLowerCase().split(' ')[0])
    );
  });

  const isSlotBooked = Boolean(
    selectedDoctor &&
      bookedSlots.some(
        (s) =>
          s.doctorId === selectedDoctor.id &&
          s.date === selectedDate &&
          s.timeSlot === selectedTimeSlot
      )
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      onOpenAuthModal();
      return;
    }

    if (!selectedDoctor) {
      setFormError('Please select an attending doctor.');
      return;
    }

    if (!selectedDate) {
      setFormError('Please choose an appointment date on the calendar.');
      return;
    }

    if (!selectedTimeSlot) {
      setFormError('Please select an available time slot.');
      return;
    }

    if (isSlotBooked) {
      setFormError('That time slot was just reserved. Please select another open slot.');
      return;
    }

    if (!patientName.trim()) {
      setFormError('Patient full name is required.');
      return;
    }

    if (!patientPhone.trim()) {
      setFormError('Patient phone number is required for appointment confirmation.');
      return;
    }

    setSubmitting(true);
    try {
      const newAppointmentData: Omit<Appointment, 'id' | 'createdAt'> = {
        patientId: user.uid,
        patientName: patientName.trim(),
        patientEmail: user.email || patientEmail,
        patientPhone: patientPhone.trim(),
        patientAge: parseInt(patientAge, 10) || 30,
        patientGender: patientGender,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorDepartment: selectedDoctor.department,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        type: visitType,
        reason: reason.trim() || 'General health consultation & diagnostic evaluation',
        status: 'confirmed',
        notes: notes.trim()
      };

      const appointmentId = await bookAppointment(newAppointmentData);

      const createdAppointment: Appointment = {
        ...newAppointmentData,
        id: appointmentId,
        createdAt: new Date().toISOString()
      };

      onBookingSuccess(createdAppointment);
    } catch (err: unknown) {
      console.error('Booking failed:', err);
      const msg = err instanceof Error ? err.message : 'Failed to book appointment. Please verify details.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 font-sans space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>Live Appointment Scheduling</span>
        </p>
        <h1 className="text-3xl font-serif font-bold text-slate-900 tracking-tight">
          Schedule Clinical Consultation
        </h1>
        <p className="text-sm text-slate-600">
          Inspect live doctor clinic dates, choose an open time window, and reserve your in-person or telehealth consultation.
        </p>
      </div>

      {!user && (
        <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Sign in with Google to Confirm Booking
              </p>
              <p className="text-xs text-emerald-800">
                You can browse live doctor schedules right now; sign in when ready to lock in your slot.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAuthModal}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs shrink-0"
          >
            Sign In with Google
          </button>
        </div>
      )}

      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-800 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Doctor & Live Calendar */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Department & Doctor Picker */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-700" />
              <span>01. Select Specialty & Physician</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Clinical Department
                </label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => {
                    setSelectedDeptId(e.target.value);
                    setSelectedDocId('');
                    setSelectedTimeSlot('');
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                >
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Attending Physician *
                </label>
                <select
                  value={selectedDocId}
                  onChange={(e) => {
                    setSelectedDocId(e.target.value);
                    setSelectedTimeSlot('');
                  }}
                  required
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                >
                  <option value="">Select a physician...</option>
                  {availableDoctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — ${doc.consultationFee}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedDoctor && (
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                  <DoctorAvatar
                    src={selectedDoctor.image}
                    name={selectedDoctor.name}
                    department={selectedDoctor.department}
                  />
                </div>
                <div className="text-xs min-w-0">
                  <p className="font-bold text-slate-900 truncate">{selectedDoctor.name}</p>
                  <p className="text-emerald-800 font-medium truncate">{selectedDoctor.specialty}</p>
                  <p className="text-slate-500 text-[11px] font-mono tabular-nums">
                    ${selectedDoctor.consultationFee} · {selectedDoctor.availableDays} · {selectedDoctor.availableHours}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 2. Live Availability Calendar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-emerald-700" />
              <span>02. Live Availability Calendar & Time Window</span>
            </h3>

            <LiveAvailabilityCalendar
              doctor={selectedDoctor}
              bookedSlots={bookedSlots}
              selectedDate={selectedDate}
              selectedTimeSlot={selectedTimeSlot}
              onSelectDate={setSelectedDate}
              onSelectTimeSlot={setSelectedTimeSlot}
            />

            {/* Consultation Mode Selector */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Consultation Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVisitType('in-person')}
                  className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors ${
                    visitType === 'in-person'
                      ? 'bg-emerald-50/70 border-emerald-600 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-xs">In-Person Clinic</p>
                    <p className="text-[11px] text-slate-500">Hospital Medical Suites</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVisitType('video')}
                  className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors ${
                    visitType === 'video'
                      ? 'bg-emerald-50/70 border-emerald-600 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Video className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-xs">Telehealth Video</p>
                    <p className="text-[11px] text-slate-500">Encrypted Video Link</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Patient Details & Confirmation */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-700" />
              <span>03. Patient Details & Confirmation</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Johnathan Smith"
                  required
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    min={1}
                    max={120}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Chief Complaint / Reason for Visit
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe primary symptoms or consultation goal..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Prior Medical Notes or Allergies (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Penicillin allergy, hypertension history..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-emerald-600 text-xs"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Selected Slot:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {selectedDate && selectedTimeSlot ? `${selectedDate} · ${selectedTimeSlot}` : 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Doctor Consultation Fee:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {selectedDoctor ? `$${selectedDoctor.consultationFee}` : '--'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Hospital Booking Fee:</span>
                <span className="font-mono font-semibold text-emerald-700">$0</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                <span>Total Due at Clinic:</span>
                <span className="font-mono text-emerald-800 text-sm">
                  {selectedDoctor ? `$${selectedDoctor.consultationFee}` : '$0'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Locking Slot & Confirming...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Clinical Appointment</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

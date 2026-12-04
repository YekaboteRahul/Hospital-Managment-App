import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Stethoscope,
  Users,
  Search,
  Plus,
  Database,
  Loader2
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Doctor } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';

interface AdminPanelProps {
  onNavigateHome: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = () => {
  const {
    allAppointments,
    doctors,
    departments,
    updateAppointmentStatus,
    saveDoctor,
    toggleDoctorStatus,
    seedDatabase
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'appointments' | 'doctors' | 'patients'>('appointments');

  // Filters for appointments
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [patientSearch, setPatientSearch] = useState<string>('');

  // Add doctor modal
  const [addDoctorOpen, setAddDoctorOpen] = useState<boolean>(false);
  const [docName, setDocName] = useState('');
  const [docDept, setDocDept] = useState('Cardiology & Heart Care');
  const [docSpecialty, setDocSpecialty] = useState('');
  const [docQualifications, setDocQualifications] = useState('');
  const [docFee, setDocFee] = useState('150');
  const [docExperience, setDocExperience] = useState('12');
  const [docHours] = useState('09:00 AM - 04:00 PM');
  const [docDays] = useState('Monday - Friday');
  const [docBio, setDocBio] = useState('');
  const [docImage, setDocImage] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  // Database seed state
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<string | null>(null);

  const filteredAppointments = allAppointments.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesDoctor = doctorFilter === 'all' || app.doctorId === doctorFilter;
    const matchesSearch =
      patientSearch === '' ||
      app.patientName.toLowerCase().includes(patientSearch.toLowerCase()) ||
      app.patientPhone.includes(patientSearch) ||
      app.patientEmail.toLowerCase().includes(patientSearch.toLowerCase());
    return matchesStatus && matchesDoctor && matchesSearch;
  });

  const totalAppointmentsCount = allAppointments.length;
  const confirmedCount = allAppointments.filter((a) => a.status === 'confirmed').length;
  const completedCount = allAppointments.filter((a) => a.status === 'completed').length;
  const activeDoctorsCount = doctors.filter((d) => d.isActive).length;

  const uniquePatientsMap = new Map<string, { name: string; email: string; phone: string; visits: number; lastDate: string }>();
  allAppointments.forEach((a) => {
    const existing = uniquePatientsMap.get(a.patientId);
    if (!existing) {
      uniquePatientsMap.set(a.patientId, {
        name: a.patientName,
        email: a.patientEmail,
        phone: a.patientPhone,
        visits: 1,
        lastDate: a.date
      });
    } else {
      existing.visits += 1;
      if (new Date(a.date).getTime() > new Date(existing.lastDate).getTime()) {
        existing.lastDate = a.date;
      }
    }
  });
  const patientsList = Array.from(uniquePatientsMap.entries()).map(([id, data]) => ({ id, ...data }));

  const totalEstimatedRevenue = allAppointments
    .filter((a) => a.status !== 'cancelled')
    .reduce((acc, curr) => {
      const doc = doctors.find((d) => d.id === curr.doctorId);
      return acc + (doc ? doc.consultationFee : 150);
    }, 0);

  const handleAddDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDoc(true);
    try {
      const newDoc: Doctor = {
        id: `doc-${Date.now()}`,
        name: docName.trim(),
        department: docDept,
        specialty: docSpecialty.trim(),
        qualifications: docQualifications.trim(),
        experienceYears: parseInt(docExperience, 10) || 10,
        consultationFee: parseFloat(docFee) || 150,
        rating: 4.9,
        reviewCount: 1,
        availableDays: docDays,
        availableHours: docHours,
        image: docImage.trim(),
        bio: docBio.trim() || 'Staff physician at Verdant Care Medical Center.',
        isActive: true,
        createdAt: new Date().toISOString()
      };

      await saveDoctor(newDoc);
      setAddDoctorOpen(false);
      setDocName('');
      setDocSpecialty('');
      setDocQualifications('');
      setDocBio('');
      setDocImage('');
    } catch (e) {
      console.error('Failed to add doctor:', e);
    } finally {
      setSavingDoc(false);
    }
  };

  const handleTriggerSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    try {
      const res = await seedDatabase();
      setSeedResult(`Synchronized ${res.doctorsCount} doctors and ${res.deptsCount} clinical departments to Cloud Firestore.`);
    } catch (err: unknown) {
      setSeedResult(`Error seeding data: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8 font-sans">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Hospital Operations Administration
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1">
            Clinical Administration Portal
          </h1>
          <p className="text-xs text-slate-500">
            Manage doctors, patient bookings, and live clinical records across Verdant Care.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTriggerSeed}
            disabled={seeding}
            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-xl text-xs border border-emerald-200 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5 text-emerald-700" />}
            <span>Sync Catalog to Firestore</span>
          </button>
          <button
            onClick={() => setAddDoctorOpen(true)}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Doctor</span>
          </button>
        </div>
      </div>

      {seedResult && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs flex items-center justify-between">
          <span>{seedResult}</span>
          <button onClick={() => setSeedResult(null)} className="text-xs text-emerald-700 font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 block">Total Appointments</span>
          <span className="text-2xl font-mono font-bold text-slate-900 mt-1 block">
            {totalAppointmentsCount}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium">All-time bookings</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 block">Active Confirmed</span>
          <span className="text-2xl font-mono font-bold text-emerald-700 mt-1 block">
            {confirmedCount}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">Upcoming visits</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 block">Completed Visits</span>
          <span className="text-2xl font-mono font-bold text-slate-900 mt-1 block">
            {completedCount}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">Discharged</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 block">Active Specialists</span>
          <span className="text-2xl font-mono font-bold text-slate-900 mt-1 block">
            {activeDoctorsCount} / {doctors.length}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium">On-duty faculty</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 col-span-2 lg:col-span-1">
          <span className="text-xs text-slate-500 block">Consultation Volume</span>
          <span className="text-2xl font-mono font-bold text-emerald-800 mt-1 block">
            ${totalEstimatedRevenue.toLocaleString()}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">{patientsList.length} unique patients</span>
        </div>
      </div>

      {/* Motion Animated Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
        {[
          { id: 'appointments' as const, label: `Appointments (${allAppointments.length})`, icon: <Calendar className="w-4 h-4" /> },
          { id: 'doctors' as const, label: `Doctor Roster (${doctors.length})`, icon: <Stethoscope className="w-4 h-4" /> },
          { id: 'patients' as const, label: `Patients (${patientsList.length})`, icon: <Users className="w-4 h-4" /> }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 px-4 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                isActive ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="admin-tab-underline"
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: APPOINTMENTS MANAGEMENT */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by patient name, phone, email..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 text-xs"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="all">All Doctors</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Ref / Patient</th>
                    <th className="py-3 px-4">Physician & Dept</th>
                    <th className="py-3 px-4">Schedule Date</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No appointments found matching current filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{app.patientName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            #{app.id.slice(0, 6)} · {app.patientPhone}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{app.doctorName}</p>
                          <p className="text-[11px] text-emerald-700">{app.doctorDepartment}</p>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <p className="font-medium text-slate-900">{app.date}</p>
                          <p className="text-[11px] text-slate-500">{app.timeSlot}</p>
                        </td>
                        <td className="py-3 px-4 capitalize">{app.type}</td>
                        <td className="py-3 px-4 capitalize font-semibold">
                          <span
                            className={
                              app.status === 'confirmed'
                                ? 'text-emerald-700'
                                : app.status === 'completed'
                                ? 'text-slate-700'
                                : app.status === 'cancelled'
                                ? 'text-rose-700'
                                : 'text-amber-700'
                            }
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {app.status !== 'completed' && (
                            <button
                              onClick={() => updateAppointmentStatus(app.id, 'completed')}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded font-semibold text-[11px]"
                            >
                              Complete
                            </button>
                          )}
                          {app.status === 'cancelled' && (
                            <button
                              onClick={() => updateAppointmentStatus(app.id, 'confirmed')}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-[11px]"
                            >
                              Re-Confirm
                            </button>
                          )}
                          {app.status !== 'cancelled' && (
                            <button
                              onClick={() => updateAppointmentStatus(app.id, 'cancelled')}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded font-semibold text-[11px]"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DOCTOR ROSTER MANAGEMENT */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 font-serif">
              Clinical Medical Staff Directory ({doctors.length})
            </h3>
            <button
              onClick={() => setAddDoctorOpen(true)}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Physician</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start gap-4 justify-between"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                    <DoctorAvatar src={doc.image} name={doc.name} department={doc.department} />
                  </div>
                  <div className="text-xs space-y-0.5 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{doc.name}</p>
                    <p className="text-[11px] text-emerald-700 font-medium truncate">{doc.department}</p>
                    <p className="text-slate-500 text-[11px] truncate">{doc.specialty}</p>
                    <p className="text-slate-700 font-mono font-semibold pt-1 tabular-nums">
                      ${doc.consultationFee} · {doc.experienceYears}y exp
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleDoctorStatus(doc.id, !doc.isActive)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors shrink-0 ${
                    doc.isActive
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-rose-50 hover:text-rose-800 hover:border-rose-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  {doc.isActive ? 'Active' : 'Off-Duty'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PATIENT DIRECTORY */}
      {activeTab === 'patients' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900 font-serif">
              Registered Hospital Patients ({patientsList.length})
            </h3>
            <p className="text-xs text-slate-500">
              Patients who have scheduled visits through the patient portal.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Total Consultations</th>
                  <th className="py-3 px-4">Last Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {patientsList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No registered patients yet.
                    </td>
                  </tr>
                ) : (
                  patientsList.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">{p.name}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{p.phone}</td>
                      <td className="py-3 px-4 text-slate-600">{p.email}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-800">
                        {p.visits}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{p.lastDate}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Doctor Modal */}
      {addDoctorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold font-serif text-slate-900">
                Add New Medical Doctor
              </h3>
              <button onClick={() => setAddDoctorOpen(false)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDoctorSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Samantha Reed, MD"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={docDept}
                    onChange={(e) => setDocDept(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sub-Specialty</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pediatric Cardiology"
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Qualifications & Board Certs</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MD (Harvard), FACC, Board Certified"
                  value={docQualifications}
                  onChange={(e) => setDocQualifications(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Consultation Fee ($)</label>
                  <input
                    type="number"
                    value={docFee}
                    onChange={(e) => setDocFee(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    value={docExperience}
                    onChange={(e) => setDocExperience(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Profile Photo Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="Leave blank to use clinical initials portrait"
                  value={docImage}
                  onChange={(e) => setDocImage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor Biography</label>
                <textarea
                  rows={2}
                  placeholder="Short clinical summary..."
                  value={docBio}
                  onChange={(e) => setDocBio(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddDoctorOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDoc}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                >
                  {savingDoc && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Doctor to Roster</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

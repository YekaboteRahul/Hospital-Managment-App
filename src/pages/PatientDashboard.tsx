import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  FileText,
  User,
  Clock,
  CheckCircle2,
  Upload,
  Download,
  Trash2,
  MapPin,
  Video,
  ShieldCheck,
  Plus,
  Loader2,
  Edit2,
  Save,
  FileCheck,
  TrendingUp,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHospital } from '../context/HospitalContext';
import { Appointment, MedicalReport, ReportCategory, ReportStatus } from '../types';
import { VitalsTrendPanel } from '../components/VitalsTrendPanel';

interface PatientDashboardProps {
  onNavigateToBooking: () => void;
  onOpenAuthModal: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  onNavigateToBooking,
  onOpenAuthModal
}) => {
  const { user, userProfile, updateProfileData } = useAuth();
  const {
    userAppointments,
    userReports,
    userVitals,
    loadingAppointments,
    loadingReports,
    loadingVitals,
    cancelAppointment,
    rescheduleAppointment,
    uploadReport,
    deleteReport,
    addVitalReading,
    deleteVitalReading
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'appointments' | 'vitals' | 'reports' | 'profile'>('appointments');

  // Report filters
  const [reportCategoryFilter, setReportCategoryFilter] = useState<string>('all');
  const [reportStatusFilter, setReportStatusFilter] = useState<string>('all');
  const [reportSearch, setReportSearch] = useState<string>('');

  // Reschedule modal state
  const [reschedulingAppointment, setReschedulingAppointment] = useState<Appointment | null>(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [newRescheduleTime, setNewRescheduleTime] = useState('10:30 AM');
  const [reschedulingLoading, setReschedulingLoading] = useState(false);

  // Upload report modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] = useState<ReportCategory>('Lab Test');
  const [reportDoctor, setReportDoctor] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportStatus, setReportStatus] = useState<ReportStatus>('Normal');
  const [reportFindings, setReportFindings] = useState('');
  const [reportFileName, setReportFileName] = useState('');
  const [reportFileSize, setReportFileSize] = useState('');
  const [uploadingReport, setUploadingReport] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Profile edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profilePhone, setProfilePhone] = useState(userProfile?.phone || '');
  const [profileBloodGroup, setProfileBloodGroup] = useState(userProfile?.bloodGroup || 'O+');
  const [profileAllergies, setProfileAllergies] = useState(userProfile?.allergies || 'No known allergies');
  const [profileEmergency, setProfileEmergency] = useState(userProfile?.emergencyContact || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Selected report preview modal
  const [selectedReportPreview, setSelectedReportPreview] = useState<MedicalReport | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6 font-sans">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
          <ShieldCheck className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-bold text-slate-900">
            Secure Patient Portal Sign-In Required
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Sign in with Google to view your scheduled consultations, log vitals trends, and manage diagnostic lab reports.
          </p>
        </div>
        <button
          onClick={onOpenAuthModal}
          className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm transition-colors"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const handleConfirmReschedule = async () => {
    if (!reschedulingAppointment || !newRescheduleDate) return;
    setReschedulingLoading(true);
    try {
      await rescheduleAppointment(reschedulingAppointment.id, newRescheduleDate, newRescheduleTime);
      setReschedulingAppointment(null);
    } catch (e) {
      console.error('Failed to reschedule:', e);
    } finally {
      setReschedulingLoading(false);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    await cancelAppointment(id, 'Cancelled by patient via portal');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReportFileName(file.name);
      const sizeKb = Math.round(file.size / 1024);
      setReportFileSize(sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`);
    }
  };

  const handleUploadReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!reportTitle.trim()) {
      setUploadError('Please provide a report title.');
      return;
    }

    setUploadingReport(true);
    try {
      await uploadReport({
        patientId: user.uid,
        patientName: user.displayName || 'Patient',
        title: reportTitle.trim(),
        category: reportCategory,
        doctorName: reportDoctor.trim() || 'Verdant Care Clinical Lab',
        date: reportDate,
        fileName: reportFileName || `${reportTitle.replace(/\s+/g, '_')}_Report.pdf`,
        fileSize: reportFileSize || '320 KB',
        findingsSummary: reportFindings.trim() || 'Diagnostic investigation completed with normal physiological parameters.',
        status: reportStatus
      });

      setUploadModalOpen(false);
      setReportTitle('');
      setReportFindings('');
      setReportFileName('');
      setReportFileSize('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save medical report.';
      setUploadError(msg);
    } finally {
      setUploadingReport(false);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfileData({
        phone: profilePhone,
        bloodGroup: profileBloodGroup,
        allergies: profileAllergies,
        emergencyContact: profileEmergency
      });
      setIsEditingProfile(false);
    } catch (e) {
      console.error('Failed to update profile:', e);
    } finally {
      setSavingProfile(false);
    }
  };

  const upcomingAppointments = userAppointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'rescheduled'
  );
  const pastAppointments = userAppointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled'
  );

  const filteredReports = userReports.filter((rep) => {
    const matchesCat = reportCategoryFilter === 'all' || rep.category === reportCategoryFilter;
    const matchesStatus = reportStatusFilter === 'all' || rep.status === reportStatusFilter;
    const matchesSearch =
      reportSearch === '' ||
      rep.title.toLowerCase().includes(reportSearch.toLowerCase()) ||
      rep.doctorName.toLowerCase().includes(reportSearch.toLowerCase());
    return matchesCat && matchesStatus && matchesSearch;
  });

  const tabs: { id: 'appointments' | 'vitals' | 'reports' | 'profile'; label: string; icon: React.ReactNode }[] = [
    { id: 'appointments', label: `Appointments (${userAppointments.length})`, icon: <Calendar className="w-4 h-4" /> },
    { id: 'vitals', label: `Vitals & Trends (${userVitals.length})`, icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'reports', label: `Medical Reports (${userReports.length})`, icon: <FileText className="w-4 h-4" /> },
    { id: 'profile', label: 'Health Profile', icon: <User className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8 font-sans">
      {/* Patient Welcome Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Patient'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 font-bold text-2xl flex items-center justify-center">
              {user.displayName?.charAt(0) || 'P'}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-serif font-bold text-slate-900">
              {user.displayName || 'Patient Portal'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{user.email} · Verified Patient Account</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-2 tabular-nums">
              <span>Blood Group: <strong className="font-mono text-slate-900">{userProfile?.bloodGroup || 'O+'}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Visits: <strong className="font-mono text-slate-900">{userAppointments.length}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Reports: <strong className="font-mono text-slate-900">{userReports.length}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Vital Logs: <strong className="font-mono text-slate-900">{userVitals.length}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-emerald-700" />
            <span>Upload Report</span>
          </button>
          <button
            onClick={onNavigateToBooking}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

      {/* Motion Animated Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
        {tabs.map((tab) => {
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
                  layoutId="portal-tab-underline"
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'appointments' && (
          <motion.div
            key="tab-appointments"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {loadingAppointments ? (
              <div className="p-12 text-center text-slate-500 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-700" />
                <p className="text-xs">Synchronizing appointments...</p>
              </div>
            ) : userAppointments.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold font-serif text-slate-900">
                  No Scheduled Appointments
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  You currently do not have any active consultations booked with Verdant Care physicians.
                </p>
                <button
                  onClick={onNavigateToBooking}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs"
                >
                  Book Your First Consultation
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-700" />
                    <span>Upcoming & Active Consultations ({upcomingAppointments.length})</span>
                  </h3>

                  {upcomingAppointments.length === 0 ? (
                    <p className="text-xs text-slate-500 bg-white p-4 rounded-xl border border-slate-200">
                      No upcoming appointments. Schedule one above.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {upcomingAppointments.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono text-slate-500">
                                #{app.id.slice(0, 8).toUpperCase()}
                              </span>
                              <span
                                className={`text-[11px] font-semibold capitalize ${
                                  app.status === 'confirmed' ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>

                            <div>
                              <h4 className="font-serif font-bold text-base text-slate-900">{app.doctorName}</h4>
                              <p className="text-xs text-emerald-800 font-medium">{app.doctorDepartment}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 tabular-nums">
                              <div>
                                <span className="text-slate-500 text-[11px] block">Date</span>
                                <strong className="font-mono text-slate-800">{app.date}</strong>
                              </div>
                              <div>
                                <span className="text-slate-500 text-[11px] block">Time Window</span>
                                <strong className="font-mono text-slate-800">{app.timeSlot}</strong>
                              </div>
                              <div className="col-span-2 pt-1.5 border-t border-slate-200/70 flex items-center gap-2 text-slate-600">
                                {app.type === 'video' ? (
                                  <span className="flex items-center gap-1 text-teal-700">
                                    <Video className="w-3.5 h-3.5" /> Video Telehealth
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-emerald-800">
                                    <MapPin className="w-3.5 h-3.5" /> In-Person Clinic
                                  </span>
                                )}
                              </div>
                            </div>

                            {app.reason && (
                              <p className="text-xs text-slate-600 line-clamp-2">
                                <span className="font-semibold text-slate-700">Reason:</span> {app.reason}
                              </p>
                            )}
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              onClick={() => {
                                setReschedulingAppointment(app);
                                setNewRescheduleDate(app.date);
                                setNewRescheduleTime(app.timeSlot);
                              }}
                              className="px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-lg font-medium"
                            >
                              Reschedule
                            </button>
                            <button
                              onClick={() => handleCancelAppointment(app.id)}
                              className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-medium"
                            >
                              Cancel Visit
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {pastAppointments.length > 0 && (
                  <div className="pt-4">
                    <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-slate-500" />
                      <span>Past Consultation Records ({pastAppointments.length})</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {pastAppointments.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white rounded-xl border border-slate-200 p-4 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{app.doctorName}</span>
                            <span className="text-[11px] capitalize font-medium text-slate-500">
                              {app.status}
                            </span>
                          </div>
                          <p className="text-slate-500 font-mono tabular-nums">
                            {app.doctorDepartment} · {app.date} · {app.timeSlot}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'vitals' && (
          <motion.div
            key="tab-vitals"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <VitalsTrendPanel
              vitals={userVitals}
              reports={userReports}
              loadingVitals={loadingVitals}
              onAddVital={addVitalReading}
              onDeleteVital={deleteVitalReading}
              patientId={user.uid}
            />
          </motion.div>
        )}

        {activeTab === 'reports' && (
          <motion.div
            key="tab-reports"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  Medical Diagnostic & Laboratory Reports
                </h3>
                <p className="text-xs text-slate-500">
                  Filter and review your uploaded pathology, radiology, and cardiology records.
                </p>
              </div>

              <button
                onClick={() => setUploadModalOpen(true)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 self-start sm:self-auto"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Report</span>
              </button>
            </div>

            {/* Interactive Filters */}
            {userReports.length > 0 && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
                <div className="sm:col-span-5 relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={reportSearch}
                    onChange={(e) => setReportSearch(e.target.value)}
                    placeholder="Search report title or physician..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-600 text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={reportCategoryFilter}
                    onChange={(e) => setReportCategoryFilter(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    <option value="all">All Categories</option>
                    <option value="Lab Test">Lab Test</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <select
                    value={reportStatusFilter}
                    onChange={(e) => setReportStatusFilter(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Normal">Normal</option>
                    <option value="Follow-up Required">Follow-up Required</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
            )}

            {loadingReports ? (
              <div className="p-12 text-center text-slate-500 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-700" />
                <p className="text-xs">Accessing medical records...</p>
              </div>
            ) : userReports.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold font-serif text-slate-900">
                  No Diagnostic Reports Uploaded Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Keep your lab panels, MRI scans, and prescriptions organized in one encrypted repository.
                </p>
                <button
                  onClick={() => setUploadModalOpen(true)}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs"
                >
                  Upload First Report
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-emerald-800">
                          {rep.category}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            rep.status === 'Normal'
                              ? 'text-emerald-700'
                              : rep.status === 'Critical'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {rep.status}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-serif font-bold text-base text-slate-900 leading-snug">{rep.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{rep.doctorName}</p>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600 tabular-nums">
                        <div className="flex justify-between text-[11px]">
                          <span>Report Date:</span>
                          <strong className="font-mono text-slate-800">{rep.date}</strong>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span>File:</span>
                          <span className="truncate max-w-[150px] text-slate-700 font-mono">{rep.fileName}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {rep.findingsSummary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => setSelectedReportPreview(rep)}
                        className="text-emerald-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>Inspect Report</span>
                      </button>

                      <button
                        onClick={() => deleteReport(rep.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                        title="Delete report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div
            key="tab-profile"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold font-serif text-slate-900">
                  Patient Medical Profile
                </h3>
                <p className="text-xs text-slate-500">
                  Health information visible to your attending Verdant Care clinicians.
                </p>
              </div>

              {!isEditingProfile ? (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors"
                >
                  {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              )}
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  disabled
                  value={user.displayName || 'Patient'}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Verified Account Email</label>
                <input
                  type="text"
                  disabled
                  value={user.email || ''}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    disabled={!isEditingProfile}
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className={`w-full p-2.5 rounded-xl border ${
                      isEditingProfile
                        ? 'border-slate-300 bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    disabled={!isEditingProfile}
                    value={profileBloodGroup}
                    onChange={(e) => setProfileBloodGroup(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isEditingProfile
                        ? 'border-slate-300 bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Known Allergies & Drug Reactions</label>
                <textarea
                  disabled={!isEditingProfile}
                  rows={2}
                  value={profileAllergies}
                  onChange={(e) => setProfileAllergies(e.target.value)}
                  placeholder="List any drug allergies, latex, food sensitivities..."
                  className={`w-full p-2.5 rounded-xl border ${
                    isEditingProfile
                      ? 'border-slate-300 bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Emergency Contact (Name & Number)</label>
                <input
                  type="text"
                  disabled={!isEditingProfile}
                  value={profileEmergency}
                  onChange={(e) => setProfileEmergency(e.target.value)}
                  placeholder="e.g. Jane Smith (Spouse) - (555) 987-6543"
                  className={`w-full p-2.5 rounded-xl border ${
                    isEditingProfile
                      ? 'border-slate-300 bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {reschedulingAppointment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200"
            >
              <h3 className="text-lg font-bold font-serif text-slate-900">
                Reschedule Clinical Appointment
              </h3>
              <p className="text-xs text-slate-500">
                Select a new date and time for consultation with {reschedulingAppointment.doctorName}.
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">New Date</label>
                  <input
                    type="date"
                    value={newRescheduleDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setNewRescheduleDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">New Time Slot</label>
                  <select
                    value={newRescheduleTime}
                    onChange={(e) => setNewRescheduleTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 font-mono"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="11:15 AM">11:15 AM</option>
                    <option value="02:15 PM">02:15 PM</option>
                    <option value="03:45 PM">03:45 PM</option>
                    <option value="05:30 PM">05:30 PM</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setReschedulingAppointment(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReschedule}
                  disabled={reschedulingLoading}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                >
                  {reschedulingLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Reschedule</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Medical Report Modal */}
      <AnimatePresence>
        {uploadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold font-serif text-slate-900">
                    Upload Clinical Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Securely link diagnostics, lab results, and imaging scans to your chart.
                  </p>
                </div>
                <button
                  onClick={() => setUploadModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                  {uploadError}
                </div>
              )}

              <form onSubmit={handleUploadReportSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Report Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Complete Blood Count & Metabolic Panel"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                    >
                      <option value="Lab Test">Lab Test</option>
                      <option value="Radiology">Radiology</option>
                      <option value="Prescription">Prescription</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Discharge Summary">Discharge Summary</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Clinical Status</label>
                    <select
                      value={reportStatus}
                      onChange={(e) => setReportStatus(e.target.value as ReportStatus)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Follow-up Required">Follow-up Required</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Reporting Doctor / Lab</label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Vance / Verdant Labs"
                      value={reportDoctor}
                      onChange={(e) => setReportDoctor(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Date of Test</label>
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Findings Summary</label>
                  <textarea
                    rows={2}
                    placeholder="Key observations, diagnostic numbers, or summary findings..."
                    value={reportFindings}
                    onChange={(e) => setReportFindings(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                  />
                </div>

                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center space-y-2 hover:border-emerald-500 transition-colors">
                  <Upload className="w-6 h-6 mx-auto text-emerald-700" />
                  <p className="text-xs font-semibold text-slate-700">
                    {reportFileName ? reportFileName : 'Choose Document / PDF / Scan'}
                  </p>
                  <p className="text-[11px] text-slate-400">PDF, PNG, JPG up to 10MB</p>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingReport}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                  >
                    {uploadingReport && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Report</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Summary Modal */}
      <AnimatePresence>
        {selectedReportPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-semibold text-emerald-800">
                    {selectedReportPreview.category}
                  </span>
                  <h3 className="text-lg font-bold font-serif text-slate-900 mt-0.5">
                    {selectedReportPreview.title}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedReportPreview(null);
                    setDownloadFeedback(null);
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">Physician:</span>
                  <strong className="text-slate-800">{selectedReportPreview.doctorName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Diagnostic Date:</span>
                  <strong className="font-mono text-slate-800">{selectedReportPreview.date}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Classification:</span>
                  <strong className="text-emerald-700">{selectedReportPreview.status}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">File Name:</span>
                  <span className="font-mono text-slate-700">{selectedReportPreview.fileName}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-1">
                  Clinical Impression & Findings
                </h4>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/70 leading-relaxed">
                  {selectedReportPreview.findingsSummary}
                </p>
              </div>

              {downloadFeedback && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {downloadFeedback}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    const summaryBlob = new Blob(
                      [
                        `Verdant Care Clinical Report Summary\n` +
                          `Title: ${selectedReportPreview.title}\n` +
                          `Category: ${selectedReportPreview.category}\n` +
                          `Physician: ${selectedReportPreview.doctorName}\n` +
                          `Date: ${selectedReportPreview.date}\n` +
                          `Status: ${selectedReportPreview.status}\n\n` +
                          `Findings:\n${selectedReportPreview.findingsSummary}\n`
                      ],
                      { type: 'text/plain;charset=utf-8' }
                    );
                    const url = URL.createObjectURL(summaryBlob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${selectedReportPreview.title.replace(/\s+/g, '_')}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setDownloadFeedback(`Downloaded clinical summary for ${selectedReportPreview.fileName}.`);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Summary</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedReportPreview(null);
                    setDownloadFeedback(null);
                  }}
                  className="px-4 py-1.5 bg-emerald-700 text-white font-semibold rounded-lg text-xs"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

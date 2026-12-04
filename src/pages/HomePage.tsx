import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Stethoscope,
  Building2,
  PhoneCall,
  ShieldCheck,
  Award,
  ArrowRight,
  Activity,
  CheckCircle2,
  Star,
  ChevronRight,
  FileText,
  ClipboardCheck
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Doctor } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';
import heroCampusImg from '../assets/images/hero_medical_campus_1796366638154.jpg';
import facilityMriImg from '../assets/images/facility_mri_suite_1796366640039.jpg';

interface HomePageProps {
  onNavigate: (tab: string, state?: unknown) => void;
  onOpenDoctorModal: (doc: Doctor) => void;
  onOpenAuthModal: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenDoctorModal,
  onOpenAuthModal
}) => {
  const { doctors, departments } = useHospital();

  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedDocId, setSelectedDocId] = useState<string>('');

  const featuredDoctors = doctors.slice(0, 4);
  const featuredDepartments = departments.slice(0, 6);

  const handleQuickBook = () => {
    onNavigate('booking', {
      preselectedDeptId: selectedDeptId,
      preselectedDocId: selectedDocId
    });
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-16 font-sans">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Narrative */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold text-emerald-300 tracking-wide">
                  Regional Academic Medical Center · JCAHO Gold Seal Accredited
                </p>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-serif font-bold tracking-tight leading-[1.1] text-balance">
                  Human-Centered Care.{' '}
                  <span className="text-emerald-300">
                    Medical Excellence.
                  </span>
                </h1>

                <p className="text-base text-slate-300 max-w-xl leading-relaxed">
                  Verdant Care brings together board-certified specialists, high-precision diagnostic imaging, and live appointment scheduling built around your recovery.
                </p>

                {/* Primary & Secondary Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => onNavigate('booking')}
                    className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Schedule Consultation</span>
                  </button>

                  <button
                    onClick={() => onNavigate('triage')}
                    className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl border border-white/20 transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <ClipboardCheck className="w-4 h-4 text-emerald-300" />
                    <span>Symptom Check</span>
                  </button>

                  <button
                    onClick={() => onNavigate('doctors')}
                    className="px-4 py-3 text-emerald-200 hover:text-white font-medium text-sm flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Browse Doctors</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Campus Visual Preview */}
              <div className="relative rounded-2xl overflow-hidden border border-white/10 h-56 sm:h-64">
                <img
                  src={heroCampusImg}
                  alt="Verdant Care Medical Pavilion Atrium"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-100 font-medium">
                    Emerald Hills Main Campus · 742 Medical Center Blvd
                  </span>
                  <a
                    href="tel:8008373268"
                    className="text-emerald-300 hover:text-white font-mono font-semibold flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>ER 24/7: (800) 837-3268</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Quick Triage & Booking Box */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="bg-white text-slate-800 rounded-2xl p-6 sm:p-7 border border-slate-200 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-bold font-serif text-slate-900">
                        Quick Slot Finder
                      </h2>
                      <p className="text-xs text-slate-500">
                        Jump straight to live physician availability
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1.5">
                        01. Clinical Department
                      </label>
                      <select
                        value={selectedDeptId}
                        onChange={(e) => {
                          setSelectedDeptId(e.target.value);
                          setSelectedDocId('');
                        }}
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs"
                      >
                        <option value="">All Clinical Departments</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1.5">
                        02. Attending Specialist
                      </label>
                      <select
                        value={selectedDocId}
                        onChange={(e) => setSelectedDocId(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs"
                      >
                        <option value="">Any available specialist</option>
                        {doctors
                          .filter((d) => !selectedDeptId || d.department.toLowerCase().includes(selectedDeptId.toLowerCase()))
                          .map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.name} — ${doc.consultationFee}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
                      <p className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Live Calendar Sync & Conflict Lock</span>
                      </p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Inspect real-time open morning, afternoon, and telehealth slots before confirming your visit.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={handleQuickBook}
                    className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Open Live Availability Calendar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Unsure which specialty?</span>
                    <button
                      onClick={() => onNavigate('triage')}
                      className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
                    >
                      <span>Run Symptom Check</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Trust Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800">
            <div className="space-y-0.5">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums">45+</p>
              <p className="text-xs text-slate-400">Board-Certified Specialists</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">24/7</p>
              <p className="text-xs text-slate-400">Level 1 Trauma & ER Care</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums">99.2%</p>
              <p className="text-xs text-slate-400">Verified Patient Satisfaction</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">&lt; 15 min</p>
              <p className="text-xs text-slate-400">Median Emergency Triage</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Guided Care & Interactive Tools Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 -mt-8 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold text-emerald-700">
              Interactive Clinical Triage & Direct ER Line
            </p>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Not sure which department fits your symptoms?
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Use our 3-step Symptom Check for specialty matching and preparation guidance, or call our 24/7 Emergency line for acute chest pain or trauma.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('triage')}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Start Symptom Check</span>
            </button>
            <a
              href="tel:8008373268"
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-rose-700" />
              <span>ER: (800) 837-3268</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Clinical Departments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>Centers of Care</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 mt-1">
              Clinical Departments & Specialties
            </h2>
          </div>

          <button
            onClick={() => onNavigate('departments')}
            className="self-start md:self-auto text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 group whitespace-nowrap"
          >
            <span>View All {departments.length} Departments</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDepartments.map((dept, index) => (
            <motion.div
              key={dept.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                  <span>0{index + 1}</span>
                  <span>{dept.bedCapacity} beds · {dept.phoneExtension}</span>
                </div>

                <div>
                  <h3 className="text-lg font-bold font-serif text-slate-900">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-3 border-t border-slate-100">
                  {dept.services.slice(0, 3).map((srv, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-center gap-2 truncate">
                      <Activity className="w-3 h-3 text-emerald-700 shrink-0" />
                      <span className="truncate">{srv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onNavigate('booking', { preselectedDeptId: dept.id })}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('departments')}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Division Info
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Lead Medical Specialists */}
      <section className="bg-slate-100/80 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Medical Faculty</span>
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 mt-1">
                Meet Our Lead Specialists
              </h2>
            </div>

            <button
              onClick={() => onNavigate('doctors')}
              className="self-start md:self-auto text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 group whitespace-nowrap"
            >
              <span>Explore All {doctors.length} Doctors</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doc) => (
              <motion.div
                key={doc.id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-emerald-500/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square bg-slate-100 overflow-hidden">
                    <DoctorAvatar src={doc.image} name={doc.name} department={doc.department} />
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs text-slate-500 truncate">
                      {doc.department}
                    </p>
                    <h3 className="font-bold text-base font-serif text-slate-900">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-1">{doc.specialty}</p>

                    <div className="pt-2.5 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <strong className="text-slate-800">{doc.rating}</strong>
                        <span>· {doc.experienceYears}y exp</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900">${doc.consultationFee}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 space-y-2">
                  <button
                    onClick={() => onNavigate('booking', { preselectedDocId: doc.id })}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Check Live Slots</span>
                  </button>
                  <button
                    onClick={() => onOpenDoctorModal(doc)}
                    className="w-full py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
                  >
                    View Profile
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Diagnostic Technology & Infrastructure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold text-emerald-700">
              Clinical Infrastructure
            </p>
            <h2 className="text-3xl font-bold font-serif text-slate-900 tracking-tight text-balance">
              Precision Diagnostics & Recovery Suites
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Verdant Care integrates next-generation imaging, minimally invasive surgical navigation, and longitudinal patient portal tracking for seamless continuity of care.
            </p>

            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">3.0 Tesla High-Resolution MRI & 256-Slice CT</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sub-millimeter diagnostic imaging with reduced radiation exposure.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Robotic-Assisted Minimally Invasive Surgery</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Smaller incisions designed for lower blood loss and faster discharge.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Encrypted Patient Portal & Vitals Tracking</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review lab results, log blood pressure trends, and manage visits online.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200">
              <img
                src={facilityMriImg}
                alt="Verdant Care 3.0 Tesla MRI Diagnostic Suite"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-semibold text-slate-900 text-xs">Zero-Infection Clinical Standard</h5>
                  <p className="text-[11px] text-slate-600">
                    HEPA-filtered suites exceeding national hospital hygiene benchmarks
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Patient Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-emerald-950 text-white rounded-2xl p-8 sm:p-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-emerald-900 pb-6">
            <div>
              <p className="text-xs font-semibold text-emerald-300">
                Patient Outcomes · 4.9 / 5.0 Across 3,200+ Verified Reviews
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold mt-1">
                Stories From Our Patients
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Care Records</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-900/50 border border-emerald-800/80 p-6 rounded-xl flex flex-col justify-between space-y-4">
              <p className="text-xs text-emerald-100 leading-relaxed">
                "Dr. Vance and the cardiology team treated my acute chest pain within 25 minutes of ER arrival. Having my ECG and follow-up labs directly in the portal made recovery clear."
              </p>
              <div className="pt-3 border-t border-emerald-800/80 text-xs">
                <p className="font-semibold text-white">Robert Torres</p>
                <p className="text-[11px] text-emerald-300">Coronary Care Patient · Cardiology</p>
              </div>
            </div>

            <div className="bg-emerald-900/50 border border-emerald-800/80 p-6 rounded-xl flex flex-col justify-between space-y-4">
              <p className="text-xs text-emerald-100 leading-relaxed">
                "The live appointment calendar let me see Dr. Al-Mansoor's exact open morning slots, upload my prior knee MRI, and track my physical therapy progress online."
              </p>
              <div className="pt-3 border-t border-emerald-800/80 text-xs">
                <p className="font-semibold text-white">Sarah Jenkins</p>
                <p className="text-[11px] text-emerald-300">Joint Reconstruction · Orthopedics</p>
              </div>
            </div>

            <div className="bg-emerald-900/50 border border-emerald-800/80 p-6 rounded-xl flex flex-col justify-between space-y-4">
              <p className="text-xs text-emerald-100 leading-relaxed">
                "Dr. Liam Chen treated our daughter with patience and warmth. Every immunization record and pediatric summary is easy to review whenever we need it."
              </p>
              <div className="pt-3 border-t border-emerald-800/80 text-xs">
                <p className="font-semibold text-white">Michael & Clara Davis</p>
                <p className="text-[11px] text-emerald-300">Pediatric Wellness · Pediatrics</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Bottom Conversion Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Ready to Schedule Your Consultation?
            </h2>
            <p className="text-sm text-slate-600">
              Select a specialist, reserve an in-person or telehealth slot, and manage vitals and medical reports from your private portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('booking')}
              className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
            <button
              onClick={onOpenAuthModal}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Patient Portal</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

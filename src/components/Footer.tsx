import React from 'react';
import {
  HeartPulse,
  PhoneCall,
  MapPin,
  Clock,
  Mail,
  ShieldCheck,
  Award,
  ChevronRight
} from 'lucide-react';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentTab }) => {
  const handleNav = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      {/* Upper Info Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Hospital Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-white font-serif tracking-tight">
                  Verdant Care
                </span>
                <p className="text-xs text-emerald-400 font-medium">Hospital & Medical Center</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Committed to providing world-class compassionate healthcare with state-of-the-art medical technology, renowned clinical specialists, and patient-first medicine.
            </p>

            <div className="pt-2 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>The Joint Commission (JCAHO) Accredited</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>HIPAA Compliant Secure Patient Data Systems</span>
              </div>
            </div>
          </div>

          {/* Col 2: Clinical Departments */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Clinical Centers
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Cardiovascular Medicine & Surgery
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Comprehensive Neurosciences & Spine
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Orthopedic Joint Replacement
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Pediatrics & Level III Neonatal Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Precision Oncology & Cancer Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('departments')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Diagnostic Radiology & 3T MRI
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Patient Services
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => handleNav('triage')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Guided Symptom Check & Triage
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('booking')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Schedule Clinical Consultation
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('doctors')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Physician & Surgeon Directory
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('dashboard')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Patient Portal & Lab Reports
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('home')}
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-emerald-500" />
                  Emergency Trauma Protocols
                </button>
              </li>
              <li>
                <span className="text-slate-500 flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  Telehealth Virtual Appointments
                </span>
              </li>
              <li>
                <span className="text-slate-500 flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  Pharmacy & Prescription Refill
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Emergency */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Emergency & Location
            </h4>

            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>
                  742 Medical Center Boulevard, Suite 100<br />
                  Emerald Hills, CA 94107
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-emerald-300">Emergency: (800) 837-3268</span>
                  <p className="text-[11px] text-slate-400">Desk: (555) 720-4000</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>care@verdantmedical.org</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Emergency: 24/7 / 365 Open</p>
                  <p className="text-slate-400 text-[11px]">Outpatient Clinics: Mon - Sat 8:00 AM - 8:00 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} Verdant Care Health System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Patient Rights</span>
            <span className="hover:text-slate-400 cursor-pointer">HIPAA Notice of Privacy Practices</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Healthcare</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

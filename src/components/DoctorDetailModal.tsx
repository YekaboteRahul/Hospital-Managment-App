import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Star,
  Calendar,
  Award,
  CheckCircle,
  Stethoscope
} from 'lucide-react';
import { Doctor } from '../types';
import { DoctorAvatar } from './DoctorAvatar';

interface DoctorDetailModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  onBookWithDoctor: (doctor: Doctor) => void;
}

export const DoctorDetailModal: React.FC<DoctorDetailModalProps> = ({
  doctor,
  onClose,
  onBookWithDoctor
}) => {
  return (
    <AnimatePresence>
      {doctor && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 bg-emerald-950 text-white relative shrink-0">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close doctor bio"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-white/20 shrink-0 bg-white">
                  <DoctorAvatar src={doctor.image} name={doctor.name} department={doctor.department} />
                </div>

                <div className="text-center sm:text-left space-y-1.5">
                  <p className="text-xs font-medium text-emerald-300">
                    {doctor.department} {doctor.isActive ? '· Accepting Patients' : '· Off-Duty'}
                  </p>
                  <h3 className="text-2xl font-bold font-serif">{doctor.name}</h3>
                  <p className="text-sm text-emerald-100">{doctor.specialty}</p>
                  <div className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-emerald-200 pt-1 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <strong className="text-white">{doctor.rating}</strong> ({doctor.reviewCount} reviews)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{doctor.experienceYears} years clinical practice</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-center">
                  <span className="text-xs text-slate-500 block">Consultation Fee</span>
                  <span className="text-lg font-mono font-bold text-slate-900">${doctor.consultationFee}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-center">
                  <span className="text-xs text-slate-500 block">Experience</span>
                  <span className="text-lg font-mono font-bold text-slate-900">{doctor.experienceYears}+ yrs</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-center col-span-2">
                  <span className="text-xs text-slate-500 block">Clinic Hours</span>
                  <span className="text-xs font-semibold text-slate-800 block truncate">{doctor.availableHours}</span>
                  <span className="text-[11px] text-slate-500 block truncate">{doctor.availableDays}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-emerald-700" />
                  Physician Biography & Clinical Focus
                </h4>
                <p className="text-slate-600 leading-relaxed text-sm bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                  {doctor.bio}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-700" />
                  Credentials & Board Certifications
                </h4>
                <p className="text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 text-xs">
                  {doctor.qualifications}
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Available for both In-Person Hospital Visits & Telehealth Video Calls</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Comprehensive initial evaluation, diagnostic review, and tailored care plan</span>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onBookWithDoctor(doctor);
                  onClose();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Check Live Slots</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

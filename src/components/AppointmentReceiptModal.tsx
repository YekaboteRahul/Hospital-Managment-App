import React from 'react';
import {
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  User,
  Stethoscope,
  Video,
  FileCheck,
  X,
  ArrowRight
} from 'lucide-react';
import { Appointment } from '../types';

interface AppointmentReceiptModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  onGoToDashboard: () => void;
}

export const AppointmentReceiptModal: React.FC<AppointmentReceiptModalProps> = ({
  appointment,
  onClose,
  onGoToDashboard
}) => {
  if (!appointment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-emerald-700 text-white p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full text-emerald-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-600/60 border border-emerald-400/40 flex items-center justify-center mb-2 shadow-inner">
            <CheckCircle2 className="w-8 h-8 text-emerald-100" />
          </div>
          <h3 className="text-xl font-bold font-serif">Appointment Confirmed</h3>
          <p className="text-xs text-emerald-100 mt-1">
            Your clinical consultation is confirmed and recorded in our systems.
          </p>
        </div>

        {/* Voucher Slip Details */}
        <div className="p-6 space-y-5 text-sm">
          {/* Slip Card */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3 font-sans">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs">
              <span className="text-slate-500 font-medium">Confirmation Ref</span>
              <span className="font-mono font-bold text-emerald-700">
                #{appointment.id.slice(0, 8).toUpperCase()}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <Stethoscope className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Attending Physician</p>
                <p className="font-bold text-slate-900">{appointment.doctorName}</p>
                <p className="text-xs text-emerald-700 font-medium">{appointment.doctorDepartment}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Scheduled Date</p>
                  <p className="font-semibold text-slate-900">{appointment.date}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Time Window</p>
                  <p className="font-semibold text-slate-900">{appointment.timeSlot}</p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Consultation Type</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  {appointment.type === 'video' ? (
                    <>
                      <Video className="w-3.5 h-3.5 text-teal-600" />
                      Telehealth Video
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      In-Person Clinic
                    </>
                  )}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Patient Name</span>
                <span className="font-semibold text-slate-800 truncate block mt-0.5">
                  {appointment.patientName}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-200/60 text-xs text-emerald-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-700" />
              Patient Preparation Instructions
            </p>
            <p className="text-[11px] text-emerald-800/90 leading-relaxed">
              Please arrive 15 minutes before your scheduled slot with any prior medical records, lab results, and your insurance card. You can also upload your past medical reports directly in your Patient Portal.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Done
            </button>
            <button
              onClick={() => {
                onClose();
                onGoToDashboard();
              }}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-700/20 transition-all flex items-center justify-center gap-1.5"
            >
              <span>View In Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

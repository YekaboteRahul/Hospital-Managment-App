import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Stethoscope,
  Search,
  Star,
  Calendar,
  Clock,
  Building2
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Doctor } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';

interface DoctorsPageProps {
  onBookWithDoctor: (doctor: Doctor) => void;
  onOpenDoctorModal: (doctor: Doctor) => void;
}

export const DoctorsPage: React.FC<DoctorsPageProps> = ({
  onBookWithDoctor,
  onOpenDoctorModal
}) => {
  const { doctors, departments } = useHospital();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [minRating, setMinRating] = useState<number>(0);

  const filteredDoctors = doctors.filter((doc) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      doc.qualifications.toLowerCase().includes(q) ||
      doc.department.toLowerCase().includes(q);

    const matchesDept =
      selectedDept === 'all' ||
      doc.department.toLowerCase().includes(selectedDept.toLowerCase()) ||
      selectedDept.toLowerCase().includes(doc.department.toLowerCase().split(' ')[0]);

    const matchesRating = doc.rating >= minRating;

    return matchesSearch && matchesDept && matchesRating;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8 font-sans">
      {/* Title & Introduction */}
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Stethoscope className="w-3.5 h-3.5" />
          <span>Medical Faculty Directory</span>
        </p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight text-balance">
          Specialist Physicians & Surgical Faculty
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Browse board-certified physicians across 9 clinical divisions, inspect consultation fees and clinic hours, and book live slots directly.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by physician name, specialty, condition..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="md:col-span-4 relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs sm:text-sm text-slate-800 bg-white"
            >
              <option value="all">All Clinical Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs sm:text-sm text-slate-800 bg-white"
            >
              <option value={0}>Any Patient Rating</option>
              <option value={4.9}>4.9+ Stars Rating</option>
              <option value={4.95}>Top Rated (4.95+)</option>
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>
            Showing <strong>{filteredDoctors.length}</strong> of {doctors.length} specialists
          </span>
          {(searchQuery || selectedDept !== 'all' || minRating > 0) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDept('all');
                setMinRating(0);
              }}
              className="text-emerald-700 hover:underline font-semibold"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-base font-serif font-semibold text-slate-900">
            No specialists match your current filters
          </p>
          <p className="text-xs text-slate-500">
            Try clearing the department filter or searching with broader clinical terms.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedDept('all');
              setMinRating(0);
            }}
            className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
          >
            Show All Doctors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => (
            <motion.div
              key={doc.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-500/50 transition-colors flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <DoctorAvatar src={doc.image} name={doc.name} department={doc.department} />
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="truncate">{doc.department}</span>
                      <span className="flex items-center gap-1 font-mono font-semibold text-slate-800 shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {doc.rating}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold font-serif text-slate-900 leading-tight">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-medium text-emerald-800 mt-0.5">{doc.specialty}</p>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-1">{doc.qualifications}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs tabular-nums">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Experience</span>
                      <strong className="text-slate-800">{doc.experienceYears}+ Years</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Consultation Fee</span>
                      <strong className="font-mono text-emerald-800">${doc.consultationFee}</strong>
                    </div>
                    <div className="col-span-2 pt-1 text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{doc.availableDays} · {doc.availableHours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-2">
                <button
                  onClick={() => onBookWithDoctor(doc)}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Check Live Slots</span>
                </button>

                <button
                  onClick={() => onOpenDoctorModal(doc)}
                  className="w-full py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
                >
                  View Clinical Bio
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

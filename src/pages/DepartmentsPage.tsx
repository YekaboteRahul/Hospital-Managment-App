import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  Search,
  PhoneCall,
  Bed,
  UserCheck,
  Stethoscope,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Filter
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Department, Doctor } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';

interface DepartmentsPageProps {
  onBookDepartment: (deptId: string) => void;
  onViewDoctor: (doctor: Doctor) => void;
}

export const DepartmentsPage: React.FC<DepartmentsPageProps> = ({
  onBookDepartment,
  onViewDoctor
}) => {
  const { departments, doctors } = useHospital();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptDetail, setSelectedDeptDetail] = useState<Department | null>(null);

  const filteredDepts = departments.filter((dept) => {
    const q = searchQuery.toLowerCase();
    return (
      dept.name.toLowerCase().includes(q) ||
      dept.description.toLowerCase().includes(q) ||
      dept.headOfDept.toLowerCase().includes(q) ||
      dept.services.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8 font-sans">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5" />
          <span>Specialized Clinical Divisions</span>
        </p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight text-balance">
          Clinical Departments & Centers of Excellence
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Explore 9 specialized hospital departments, department chiefs, inpatient bed capacities, and direct consultation scheduling.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search departments by specialty, procedure, or condition..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-2 self-start sm:self-auto shrink-0 tabular-nums">
          <Filter className="w-3.5 h-3.5 text-emerald-700" />
          <span>Showing <strong>{filteredDepts.length}</strong> of {departments.length} departments</span>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDepts.map((dept) => {
          const deptDocs = doctors.filter((doc) =>
            doc.department.toLowerCase().includes(dept.name.toLowerCase().split(' ')[0]) ||
            dept.name.toLowerCase().includes(doc.department.toLowerCase().split(' ')[0])
          );

          return (
            <motion.div
              key={dept.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 hover:border-emerald-500/50 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5 text-emerald-700" />
                        {dept.bedCapacity} beds
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 font-mono text-emerald-800">
                        <PhoneCall className="w-3 h-3" />
                        {dept.phoneExtension}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-serif text-slate-900">
                      {dept.name}
                    </h3>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dept.description}
                </p>

                <div className="py-2.5 border-y border-slate-100 flex items-center gap-2 text-xs text-slate-700">
                  <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-slate-500">Chief:</span>
                  <strong className="text-slate-900">{dept.headOfDept}</strong>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-2">
                    Clinical Interventions & Capabilities
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {dept.services.map((srv, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{srv}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {deptDocs.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2.5">
                      <Stethoscope className="w-3.5 h-3.5 text-emerald-700" />
                      Division Specialists ({deptDocs.length})
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {deptDocs.map((doc) => (
                        <button
                          key={doc.id}
                          onClick={() => onViewDoctor(doc)}
                          className="flex items-center gap-2 py-1 pl-1 pr-3 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-xs transition-colors"
                        >
                          <div className="w-6 h-6 rounded-md overflow-hidden shrink-0">
                            <DoctorAvatar src={doc.image} name={doc.name} department={doc.department} />
                          </div>
                          <span className="font-medium text-slate-800 truncate max-w-[140px]">
                            {doc.name.split(' ')[0]} {doc.name.split(' ')[1]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => onBookDepartment(dept.id)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book in Department</span>
                </button>

                <button
                  onClick={() => setSelectedDeptDetail(dept)}
                  className="text-xs font-semibold text-slate-600 hover:text-emerald-800 flex items-center gap-1"
                >
                  <span>Division Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Department Detail Modal */}
      <AnimatePresence>
        {selectedDeptDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-200"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs text-emerald-700 font-semibold">
                    Verdant Care Clinical Division
                  </span>
                  <h3 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                    {selectedDeptDetail.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedDeptDetail(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedDeptDetail.description}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 block">Department Chief</span>
                  <span className="font-semibold text-slate-900">{selectedDeptDetail.headOfDept}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 block">Direct Extension</span>
                  <span className="font-mono font-semibold text-emerald-800">{selectedDeptDetail.phoneExtension}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Clinical Procedures & Capabilities
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {selectedDeptDetail.services.map((s, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedDeptDetail(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const id = selectedDeptDetail.id;
                    setSelectedDeptDetail(null);
                    onBookDepartment(id);
                  }}
                  className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Consultation</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

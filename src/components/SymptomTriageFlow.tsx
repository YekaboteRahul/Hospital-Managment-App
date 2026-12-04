import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Sparkles,
  Activity,
  AlertTriangle,
  PhoneCall,
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Clock,
  Stethoscope,
  ShieldAlert
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Doctor } from '../types';
import { DoctorAvatar } from './DoctorAvatar';

interface SymptomTriageFlowProps {
  onSelectDoctorForBooking: (doctor: Doctor) => void;
  onSelectDeptForBooking: (deptId: string) => void;
  onViewDoctorModal: (doctor: Doctor) => void;
}

interface TriageCategory {
  id: string;
  deptId: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  symptoms: { id: string; label: string; isRedFlag?: boolean }[];
  prepGuidance: string[];
}

const TRIAGE_CATEGORIES: TriageCategory[] = [
  {
    id: 'cardio',
    deptId: 'cardiology',
    label: 'Heart, Chest & Circulation',
    subtitle: 'Palpitations, blood pressure, chest tightness, shortness of breath',
    icon: <HeartPulse className="w-5 h-5" />,
    symptoms: [
      { id: 'c1', label: 'Mild fluttering or occasional rapid heartbeat' },
      { id: 'c2', label: 'Elevated blood pressure readings at home' },
      { id: 'c3', label: 'Mild ankle swelling or exertional fatigue' },
      { id: 'c4', label: 'Crushing chest pressure radiating to arm or jaw', isRedFlag: true },
      { id: 'c5', label: 'Sudden severe shortness of breath at rest', isRedFlag: true }
    ],
    prepGuidance: [
      'Bring recent blood pressure logs or wearable ECG readings',
      'List all current cardiovascular or blood-thinning medications',
      'Wear loose-fitting clothing for resting 12-lead ECG testing'
    ]
  },
  {
    id: 'neuro',
    deptId: 'neurology',
    label: 'Head, Nerves & Spine',
    subtitle: 'Migraines, dizziness, numbness, radiating neck or back pain',
    icon: <Brain className="w-5 h-5" />,
    symptoms: [
      { id: 'n1', label: 'Recurring migraines or tension headaches' },
      { id: 'n2', label: 'Tingling or numbness in hands or feet' },
      { id: 'n3', label: 'Persistent vertigo or balance unsteadiness' },
      { id: 'n4', label: 'Sudden facial droop, arm weakness, or slurred speech', isRedFlag: true },
      { id: 'n5', label: 'Worst sudden headache of life with vision loss', isRedFlag: true }
    ],
    prepGuidance: [
      'Keep a brief diary of headache triggers and frequency',
      'Bring any prior brain or spine MRI/CT CDs or radiology summaries',
      'Note any recent head trauma or neck stiffness'
    ]
  },
  {
    id: 'ortho',
    deptId: 'orthopedics',
    label: 'Bones, Joints & Sports Injury',
    subtitle: 'Knee pain, shoulder stiffness, sprains, joint mobility limits',
    icon: <Bone className="w-5 h-5" />,
    symptoms: [
      { id: 'o1', label: 'Chronic knee, hip, or shoulder joint stiffness' },
      { id: 'o2', label: 'Sports sprain, strain, or reduced range of motion' },
      { id: 'o3', label: 'Wrist or carpal tunnel soreness during work' },
      { id: 'o4', label: 'Visible limb deformity or inability to bear any weight', isRedFlag: true }
    ],
    prepGuidance: [
      'Wear shorts or sleeveless athletic wear for joint examination',
      'Bring prior X-rays or physical therapy progress notes',
      'Avoid anti-inflammatory painkillers 4 hours prior if advised'
    ]
  },
  {
    id: 'peds',
    deptId: 'pediatrics',
    label: 'Pediatric & Adolescent Care',
    subtitle: 'Child fever, cough, growth checks, earache, vaccinations',
    icon: <Baby className="w-5 h-5" />,
    symptoms: [
      { id: 'p1', label: 'Low-grade fever, ear discomfort, or persistent cough' },
      { id: 'p2', label: 'Routine wellness exam or school immunization review' },
      { id: 'p3', label: 'Seasonal allergies or mild wheezing' },
      { id: 'p4', label: 'Labored breathing, unresponsiveness, or fever > 104°F', isRedFlag: true }
    ],
    prepGuidance: [
      'Bring child immunization record and recent growth chart',
      'Record child weight and recent fever temperatures with times',
      'Bring comfort items for younger pediatric patients'
    ]
  },
  {
    id: 'derm',
    deptId: 'dermatology',
    label: 'Skin, Hair & Mole Checks',
    subtitle: 'Eczema, changing moles, acne, allergic skin reactions',
    icon: <Sparkles className="w-5 h-5" />,
    symptoms: [
      { id: 'd1', label: 'Persistent rash, dry patches, or itching' },
      { id: 'd2', label: 'Changing mole shape, border, or pigment color' },
      { id: 'd3', label: 'Recurring acne or scalp inflammation' },
      { id: 'd4', label: 'Rapidly spreading hives with lip or throat swelling', isRedFlag: true }
    ],
    prepGuidance: [
      'Avoid applying heavy makeup or tinted lotions to skin areas',
      'Take clear daylight photos if the rash fluctuates daily',
      'Bring names of any topical creams or soaps started recently'
    ]
  },
  {
    id: 'general',
    deptId: 'general-surgery',
    label: 'Abdominal & General Care',
    subtitle: 'Digestive pain, hernia bulge, thyroid swelling, surgical consults',
    icon: <Activity className="w-5 h-5" />,
    symptoms: [
      { id: 'g1', label: 'Localized abdominal discomfort or hernia bulge' },
      { id: 'g2', label: 'Gallbladder or post-meal upper right soreness' },
      { id: 'g3', label: 'Second opinion for minimally invasive procedure' },
      { id: 'g4', label: 'Severe rigid abdominal pain with high fever or vomiting', isRedFlag: true }
    ],
    prepGuidance: [
      'Note whether pain worsens after meals or physical exertion',
      'Bring recent abdominal ultrasound or blood panel reports',
      'Fast for 4 hours only if instructed for diagnostic ultrasound'
    ]
  }
];

const DURATIONS = ['Started today', '2–5 days', '1–3 weeks', 'Over 1 month'];
const SEVERITIES: { id: 'mild' | 'moderate' | 'severe'; label: string; desc: string }[] = [
  { id: 'mild', label: 'Mild', desc: 'Manageable discomfort, daily routine intact' },
  { id: 'moderate', label: 'Moderate', desc: 'Noticeably affects sleep, work, or mobility' },
  { id: 'severe', label: 'Severe', desc: 'Intense or rapidly worsening symptoms' }
];

export const SymptomTriageFlow: React.FC<SymptomTriageFlowProps> = ({
  onSelectDoctorForBooking,
  onSelectDeptForBooking,
  onViewDoctorModal
}) => {
  const { doctors, departments } = useHospital();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [duration, setDuration] = useState<string>('2–5 days');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');

  const selectedCategory = TRIAGE_CATEGORIES.find((c) => c.id === selectedCategoryId);

  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((id) => id !== symptomId) : [...prev, symptomId]
    );
  };

  const hasRedFlagSymptom = Boolean(
    selectedCategory?.symptoms.some((s) => s.isRedFlag && selectedSymptoms.includes(s.id))
  );
  const isEmergency = hasRedFlagSymptom || (severity === 'severe' && selectedCategory?.id === 'cardio');

  const matchedDepartment = departments.find((d) => d.id === selectedCategory?.deptId);
  const matchedDoctors = doctors.filter((doc) => {
    if (!matchedDepartment) return false;
    const deptKeyword = matchedDepartment.name.toLowerCase().split(' ')[0];
    return doc.isActive && doc.department.toLowerCase().includes(deptKeyword);
  });

  const handleReset = () => {
    setStep(1);
    setSelectedCategoryId('');
    setSelectedSymptoms([]);
    setDuration('2–5 days');
    setSeverity('moderate');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">
            Clinical Care Navigator
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight text-balance">
            Guided Symptom Check & Specialist Matching
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Answer three quick clinical screening steps to identify the right medical department, urgent care guidance, and available Verdant Care physicians.
          </p>
        </div>

        {step > 1 && (
          <button
            onClick={handleReset}
            className="self-start sm:self-auto px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start Over</span>
          </button>
        )}
      </div>

      {/* Progress Indicator */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2.5">
          <span className={step >= 1 ? 'text-emerald-800 font-semibold' : ''}>
            01. Body System
          </span>
          <span className={step >= 2 ? 'text-emerald-800 font-semibold' : ''}>
            02. Symptoms & Severity
          </span>
          <span className={step >= 3 ? 'text-emerald-800 font-semibold' : ''}>
            03. Specialist Match
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-700 rounded-full"
            initial={false}
            animate={{ width: step === 1 ? '33.3%' : step === 2 ? '66.6%' : '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="triage-step-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate-900">
                Where are you experiencing primary symptoms?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select the clinical area that best matches your current concern.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TRIAGE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setSelectedSymptoms([]);
                      setStep(2);
                    }}
                    className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-600'
                        : 'bg-white border-slate-200 hover:border-emerald-500/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70 flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-serif font-semibold text-slate-900">
                        {cat.label}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {cat.subtitle}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 2 && selectedCategory && (
          <motion.div
            key="triage-step-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">{selectedCategory.label}</p>
                <h2 className="text-xl font-serif font-semibold text-slate-900 mt-0.5">
                  Select symptoms, duration & severity
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change area
              </button>
            </div>

            {/* Symptoms checkboxes */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-800">
                Which symptoms apply? (Select all that match)
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {selectedCategory.symptoms.map((sym) => {
                  const checked = selectedSymptoms.includes(sym.id);
                  return (
                    <button
                      type="button"
                      key={sym.id}
                      onClick={() => toggleSymptom(sym.id)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 transition-colors ${
                        checked
                          ? sym.isRedFlag
                            ? 'bg-rose-50 border-rose-400 text-rose-950 font-semibold'
                            : 'bg-emerald-50/70 border-emerald-600 text-emerald-950 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            checked
                              ? sym.isRedFlag
                                ? 'bg-rose-600 border-rose-600 text-white'
                                : 'bg-emerald-700 border-emerald-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <CheckCircle2 className="w-3 h-3" />}
                        </span>
                        <span>{sym.label}</span>
                      </span>
                      {sym.isRedFlag && (
                        <span className="text-[11px] font-semibold text-rose-700 whitespace-nowrap shrink-0">
                          Urgent screen
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration & Severity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-800">
                  How long have symptoms been present?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {DURATIONS.map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium text-left transition-colors ${
                        duration === d
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-800">
                  Current discomfort or severity
                </label>
                <div className="space-y-2">
                  {SEVERITIES.map((sev) => (
                    <button
                      type="button"
                      key={sev.id}
                      onClick={() => setSeverity(sev.id)}
                      className={`w-full p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 ${
                        severity === sev.id
                          ? sev.id === 'severe'
                            ? 'bg-amber-50 border-amber-500 text-amber-950'
                            : 'bg-emerald-50/70 border-emerald-600 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-semibold">{sev.label}</span>
                      <span className="text-[11px] text-slate-500 truncate">{sev.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors"
              >
                <span>View Care Recommendation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && selectedCategory && (
          <motion.div
            key="triage-step-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Emergency Guidance if red flags selected */}
            {isEmergency && (
              <div className="bg-rose-50 border border-rose-300 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-rose-800">
                      Immediate Medical Attention Recommended
                    </p>
                    <h3 className="text-lg font-serif font-bold text-rose-950">
                      Do not wait for an outpatient appointment
                    </h3>
                    <p className="text-xs text-rose-900 leading-relaxed max-w-2xl">
                      Based on the urgent symptoms selected, please call emergency services or proceed directly to Verdant Care’s 24/7 Level 1 Emergency Trauma Center.
                    </p>
                  </div>
                </div>
                <a
                  href="tel:8008373268"
                  className="px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shrink-0 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call ER: (800) 837-3268</span>
                </a>
              </div>
            )}

            {/* Recommended Department Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Recommended Specialty</span>
                    <span aria-hidden="true">·</span>
                    <span>Duration: {duration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">Severity: {severity}</span>
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-slate-900">
                    {matchedDepartment?.name || selectedCategory.label}
                  </h2>
                  {matchedDepartment && (
                    <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                      {matchedDepartment.description}
                    </p>
                  )}
                </div>

                {matchedDepartment && (
                  <button
                    onClick={() => onSelectDeptForBooking(matchedDepartment.id)}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book Department Visit</span>
                  </button>
                )}
              </div>

              {/* Preparation guidance */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-800">
                  Suggested Visit Preparation
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {selectedCategory.prepGuidance.map((tip, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Doctors */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-serif font-semibold text-slate-900 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-emerald-700" />
                    <span>Available Specialists in This Department ({matchedDoctors.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Adjust symptoms
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedDoctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-500/60 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                          <DoctorAvatar src={doc.image} name={doc.name} department={doc.department} />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h4 className="font-serif font-bold text-base text-slate-900 truncate">
                            {doc.name}
                          </h4>
                          <p className="text-xs font-medium text-emerald-800 truncate">
                            {doc.specialty}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                            <span>{doc.experienceYears} yrs exp</span>
                            <span aria-hidden="true">·</span>
                            <span>Rating {doc.rating}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-slate-800">
                              ${doc.consultationFee}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-0.5">
                            <Clock className="w-3 h-3 text-emerald-700" />
                            <span>{doc.availableDays} · {doc.availableHours}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => onViewDoctorModal(doc)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          View Bio
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectDoctorForBooking(doc)}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Check Live Slots</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  This clinical navigation guide is for appointment triage only and does not substitute for an in-person medical diagnosis.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

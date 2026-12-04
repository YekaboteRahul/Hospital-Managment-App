import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  HeartPulse,
  Droplets,
  Plus,
  Trash2,
  Loader2,
  X,
  TrendingUp
} from 'lucide-react';
import { VitalReading, MedicalReport } from '../types';

interface VitalsTrendPanelProps {
  vitals: VitalReading[];
  reports: MedicalReport[];
  loadingVitals: boolean;
  onAddVital: (reading: Omit<VitalReading, 'id' | 'createdAt'>) => Promise<string>;
  onDeleteVital: (id: string) => Promise<void>;
  patientId: string;
}

type MetricType = 'bp' | 'hr' | 'glucose';
type TimeframeType = '7d' | '30d' | '6m' | 'all';

const METRIC_META: Record<
  MetricType,
  {
    label: string;
    unit: string;
    normalRangeText: string;
    minY: number;
    maxY: number;
    bandLow: number;
    bandHigh: number;
  }
> = {
  bp: {
    label: 'Blood Pressure',
    unit: 'mmHg',
    normalRangeText: 'Target: < 120 / 80 mmHg',
    minY: 50,
    maxY: 180,
    bandLow: 70,
    bandHigh: 120
  },
  hr: {
    label: 'Resting Heart Rate',
    unit: 'BPM',
    normalRangeText: 'Normal: 60 – 100 BPM',
    minY: 40,
    maxY: 130,
    bandLow: 60,
    bandHigh: 100
  },
  glucose: {
    label: 'Fasting Glucose',
    unit: 'mg/dL',
    normalRangeText: 'Normal: 70 – 99 mg/dL',
    minY: 55,
    maxY: 180,
    bandLow: 70,
    bandHigh: 99
  }
};

export const VitalsTrendPanel: React.FC<VitalsTrendPanelProps> = ({
  vitals,
  reports,
  loadingVitals,
  onAddVital,
  onDeleteVital,
  patientId
}) => {
  const [activeMetric, setActiveMetric] = useState<MetricType>('bp');
  const [timeframe, setTimeframe] = useState<TimeframeType>('all');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Add vital modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().split('T')[0]);
  const [systolic, setSystolic] = useState('118');
  const [diastolic, setDiastolic] = useState('76');
  const [heartRate, setHeartRate] = useState('68');
  const [glucose, setGlucose] = useState('92');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredVitals = useMemo(() => {
    const sorted = [...vitals].sort(
      (a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime()
    );
    if (timeframe === 'all') return sorted;

    const now = new Date();
    const daysMap: Record<Exclude<TimeframeType, 'all'>, number> = {
      '7d': 7,
      '30d': 30,
      '6m': 180
    };
    const cutoff = new Date(now.getTime() - daysMap[timeframe] * 24 * 60 * 60 * 1000);
    return sorted.filter((v) => new Date(v.recordedDate).getTime() >= cutoff.getTime());
  }, [vitals, timeframe]);

  const latestReading = filteredVitals.length > 0 ? filteredVitals[filteredVitals.length - 1] : null;
  const meta = METRIC_META[activeMetric];

  // SVG Chart Geometry
  const width = 680;
  const height = 240;
  const padX = 44;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const yToPx = (val: number) => {
    const clamped = Math.max(meta.minY, Math.min(meta.maxY, val));
    const ratio = (clamped - meta.minY) / (meta.maxY - meta.minY);
    return padY + plotH - ratio * plotH;
  };

  const xToPx = (index: number, total: number) => {
    if (total <= 1) return padX + plotW / 2;
    return padX + (index / (total - 1)) * plotW;
  };

  const primaryPoints = useMemo(() => {
    return filteredVitals.map((v, idx) => {
      const val =
        activeMetric === 'bp'
          ? v.systolic
          : activeMetric === 'hr'
          ? v.heartRate
          : v.glucose || 90;
      return {
        x: xToPx(idx, filteredVitals.length),
        y: yToPx(val),
        val,
        secondaryVal: activeMetric === 'bp' ? v.diastolic : undefined,
        secondaryY: activeMetric === 'bp' ? yToPx(v.diastolic) : undefined,
        reading: v
      };
    });
  }, [filteredVitals, activeMetric]);

  const primaryPath = useMemo(() => {
    if (primaryPoints.length < 2) return '';
    return primaryPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [primaryPoints]);

  const secondaryPath = useMemo(() => {
    if (activeMetric !== 'bp' || primaryPoints.length < 2) return '';
    return primaryPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${(pt.secondaryY || pt.y).toFixed(1)}`)
      .join(' ');
  }, [primaryPoints, activeMetric]);

  const areaPath = useMemo(() => {
    if (primaryPoints.length < 2) return '';
    const baselineY = padY + plotH;
    const first = primaryPoints[0];
    const last = primaryPoints[primaryPoints.length - 1];
    return `${primaryPath} L ${last.x.toFixed(1)} ${baselineY} L ${first.x.toFixed(1)} ${baselineY} Z`;
  }, [primaryPath, primaryPoints]);

  // Report status distribution
  const reportStats = useMemo(() => {
    const total = reports.length;
    const normal = reports.filter((r) => r.status === 'Normal').length;
    const followUp = reports.filter((r) => r.status === 'Follow-up Required').length;
    const critical = reports.filter((r) => r.status === 'Critical').length;
    return { total, normal, followUp, critical };
  }, [reports]);

  const handleSaveVital = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const sysNum = parseInt(systolic, 10);
    const diaNum = parseInt(diastolic, 10);
    const hrNum = parseInt(heartRate, 10);
    const gluNum = glucose ? parseInt(glucose, 10) : undefined;

    if (isNaN(sysNum) || sysNum < 60 || sysNum > 260) {
      setFormError('Systolic pressure must be between 60 and 260 mmHg.');
      return;
    }
    if (isNaN(diaNum) || diaNum < 30 || diaNum > 160) {
      setFormError('Diastolic pressure must be between 30 and 160 mmHg.');
      return;
    }
    if (isNaN(hrNum) || hrNum < 30 || hrNum > 220) {
      setFormError('Heart rate must be between 30 and 220 BPM.');
      return;
    }

    setSaving(true);
    try {
      await onAddVital({
        patientId,
        recordedDate,
        systolic: sysNum,
        diastolic: diaNum,
        heartRate: hrNum,
        glucose: gluNum,
        notes: notes.trim()
      });
      setModalOpen(false);
      setNotes('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save vital reading.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Latest Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-serif font-bold text-slate-900">
            Clinical Vitals & Diagnostic Trends
          </h3>
          <p className="text-xs text-slate-500">
            Track longitudinal blood pressure, resting heart rate, fasting glucose, and lab outcomes.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Log Vital Reading</span>
        </button>
      </div>

      {/* Latest Snapshot Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveMetric('bp')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            activeMetric === 'bp'
              ? 'bg-emerald-50/60 border-emerald-600'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-emerald-700" />
              Blood Pressure
            </span>
            <span className="text-[11px]">mmHg</span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {latestReading ? `${latestReading.systolic}/${latestReading.diastolic}` : '--/--'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {latestReading ? `Last logged ${latestReading.recordedDate}` : 'No readings logged yet'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveMetric('hr')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            activeMetric === 'hr'
              ? 'bg-emerald-50/60 border-emerald-600'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-700" />
              Resting Heart Rate
            </span>
            <span className="text-[11px]">BPM</span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {latestReading ? latestReading.heartRate : '--'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {latestReading ? `Last logged ${latestReading.recordedDate}` : 'No readings logged yet'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveMetric('glucose')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            activeMetric === 'glucose'
              ? 'bg-emerald-50/60 border-emerald-600'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-emerald-700" />
              Fasting Glucose
            </span>
            <span className="text-[11px]">mg/dL</span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {latestReading?.glucose ? latestReading.glucose : '--'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {latestReading ? `Last logged ${latestReading.recordedDate}` : 'No readings logged yet'}
          </p>
        </button>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-serif font-bold text-slate-900">
              {meta.label} Trend
            </h4>
            <p className="text-xs text-slate-500 font-mono">{meta.normalRangeText}</p>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {(['7d', '30d', '6m', 'all'] as TimeframeType[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-colors uppercase ${
                  timeframe === tf
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {loadingVitals ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-700" />
            <p className="text-xs">Loading physiological trends...</p>
          </div>
        ) : filteredVitals.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-11 h-11 mx-auto rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-serif font-semibold text-slate-900">
                No vital readings in this timeframe
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Log your blood pressure, resting heart rate, and blood glucose measurements to view interactive clinical trends against target ranges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
            >
              Log First Vital Reading
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Interactive SVG Chart */}
            <div className="relative w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full min-w-[460px] h-auto select-none"
                role="img"
                aria-label={`${meta.label} trend chart`}
              >
                <defs>
                  <linearGradient id="vitalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Clinical Normal Reference Band */}
                <rect
                  x={padX}
                  y={yToPx(meta.bandHigh)}
                  width={plotW}
                  height={Math.max(4, yToPx(meta.bandLow) - yToPx(meta.bandHigh))}
                  fill="#ecfdf5"
                />

                {/* Y-axis reference lines */}
                {[meta.minY, Math.round((meta.minY + meta.maxY) / 2), meta.maxY].map((tick) => {
                  const y = yToPx(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={padX + plotW}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padX - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Area fill */}
                {areaPath && (
                  <motion.path
                    d={areaPath}
                    fill="url(#vitalAreaGrad)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35 }}
                  />
                )}

                {/* Primary Line */}
                {primaryPath && (
                  <motion.path
                    key={`${activeMetric}-${timeframe}-${filteredVitals.length}`}
                    d={primaryPath}
                    fill="none"
                    stroke="#047857"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}

                {/* Secondary Diastolic Line for BP */}
                {secondaryPath && (
                  <motion.path
                    key={`sec-${timeframe}-${filteredVitals.length}`}
                    d={secondaryPath}
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}

                {/* Interactive Data Points */}
                {primaryPoints.map((pt, idx) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <g
                      key={pt.reading.id}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={pt.x}
                        y1={padY}
                        x2={pt.x}
                        y2={padY + plotH}
                        stroke={isHovered ? '#059669' : 'transparent'}
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />

                      {pt.secondaryY !== undefined && (
                        <circle
                          cx={pt.x}
                          cy={pt.secondaryY}
                          r={isHovered ? 5 : 3.5}
                          fill="#ffffff"
                          stroke="#0d9488"
                          strokeWidth="2"
                        />
                      )}

                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 6 : 4}
                        fill={isHovered ? '#047857' : '#ffffff'}
                        stroke="#047857"
                        strokeWidth="2.2"
                      />

                      {/* X-axis date label */}
                      {(filteredVitals.length <= 7 || idx === 0 || idx === filteredVitals.length - 1 || idx % 2 === 0) && (
                        <text
                          x={pt.x}
                          y={height - 4}
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] font-mono"
                        >
                          {pt.reading.recordedDate.slice(5)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Hover Inspection Bar */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              {hoveredIdx !== null && primaryPoints[hoveredIdx] ? (
                <div className="flex flex-wrap items-center gap-4 text-slate-800">
                  <span className="font-mono font-semibold text-emerald-800">
                    {primaryPoints[hoveredIdx].reading.recordedDate}
                  </span>
                  <span>
                    BP:{' '}
                    <strong className="font-mono">
                      {primaryPoints[hoveredIdx].reading.systolic}/{primaryPoints[hoveredIdx].reading.diastolic}
                    </strong>{' '}
                    mmHg
                  </span>
                  <span>
                    HR: <strong className="font-mono">{primaryPoints[hoveredIdx].reading.heartRate}</strong> bpm
                  </span>
                  {primaryPoints[hoveredIdx].reading.glucose && (
                    <span>
                      Glucose: <strong className="font-mono">{primaryPoints[hoveredIdx].reading.glucose}</strong> mg/dL
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-slate-500">
                  Hover or tap any data point to inspect full clinical measurements. Shaded band marks normal reference range.
                </span>
              )}
              {activeMetric === 'bp' && (
                <span className="text-[11px] text-slate-500 font-mono">
                  Solid: Systolic · Dashed: Diastolic
                </span>
              )}
            </div>

            {/* Compact History Log */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Recorded Measurements ({filteredVitals.length})
              </p>
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                {[...filteredVitals].reverse().map((v) => (
                  <div
                    key={v.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs tabular-nums"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-slate-500">{v.recordedDate}</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {v.systolic}/{v.diastolic} mmHg
                      </span>
                      <span className="text-slate-600 font-mono">{v.heartRate} bpm</span>
                      {v.glucose && (
                        <span className="text-slate-600 font-mono">{v.glucose} mg/dL</span>
                      )}
                      {v.notes && (
                        <span className="text-slate-500 truncate max-w-[180px]">· {v.notes}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteVital(v.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      aria-label="Delete vital reading"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Diagnostic Report Status Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-serif font-bold text-slate-900">
              Lab & Diagnostic Report Summary
            </h4>
            <p className="text-xs text-slate-500">
              Distribution across {reportStats.total} uploaded patient records
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            {reportStats.total} total
          </span>
        </div>

        {reportStats.total === 0 ? (
          <p className="text-xs text-slate-500">
            Upload diagnostic lab results in the Medical Reports tab to see clinical status trends here.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
              {reportStats.normal > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(reportStats.normal / reportStats.total) * 100}%` }}
                  transition={{ duration: 0.4 }}
                  className="bg-emerald-600 h-full"
                />
              )}
              {reportStats.followUp > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(reportStats.followUp / reportStats.total) * 100}%` }}
                  transition={{ duration: 0.4 }}
                  className="bg-amber-500 h-full"
                />
              )}
              {reportStats.critical > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(reportStats.critical / reportStats.total) * 100}%` }}
                  transition={{ duration: 0.4 }}
                  className="bg-rose-600 h-full"
                />
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-emerald-800 font-semibold block">Normal</span>
                <span className="font-mono text-lg font-bold text-slate-900">{reportStats.normal}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-amber-800 font-semibold block">Follow-up</span>
                <span className="font-mono text-lg font-bold text-slate-900">{reportStats.followUp}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-rose-800 font-semibold block">Critical</span>
                <span className="font-mono text-lg font-bold text-slate-900">{reportStats.critical}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Vital Modal */}
      <AnimatePresence>
        {modalOpen && (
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
              className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-serif font-bold text-slate-900">
                    Log Vital Reading
                  </h3>
                  <p className="text-xs text-slate-500">
                    Saved privately to your encrypted health portal
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSaveVital} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Measurement Date *</label>
                  <input
                    type="date"
                    required
                    value={recordedDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setRecordedDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Systolic (mmHg) *</label>
                    <input
                      type="number"
                      required
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Diastolic (mmHg) *</label>
                    <input
                      type="number"
                      required
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Heart Rate (BPM) *</label>
                    <input
                      type="number"
                      required
                      value={heartRate}
                      onChange={(e) => setHeartRate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Glucose (mg/dL)</label>
                    <input
                      type="number"
                      value={glucose}
                      onChange={(e) => setGlucose(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notes (Optional)</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Morning fasting reading before medication"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Reading</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

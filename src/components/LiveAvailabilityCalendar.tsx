import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Sun,
  Sunset,
  Moon,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { BookedSlot, Doctor } from '../types';

export const CLINIC_TIME_SLOTS = {
  morning: ['09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM'],
  afternoon: ['01:30 PM', '02:15 PM', '03:00 PM', '03:45 PM'],
  evening: ['04:30 PM', '05:30 PM', '06:15 PM']
};

export const ALL_TIME_SLOTS = [
  ...CLINIC_TIME_SLOTS.morning,
  ...CLINIC_TIME_SLOTS.afternoon,
  ...CLINIC_TIME_SLOTS.evening
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function isDoctorAvailableOnDay(doctor: Doctor | undefined, dateObj: Date): boolean {
  if (!doctor) return dateObj.getDay() !== 0; // Sunday closed by default if no doctor selected
  const days = doctor.availableDays.toLowerCase();
  if (days.includes('24/7')) return true;

  const dayIndex = dateObj.getDay();
  const dayName = DAY_NAMES[dayIndex];

  if (days.includes('monday - friday')) {
    return dayIndex >= 1 && dayIndex <= 5;
  }
  if (days.includes('monday - thursday')) {
    return dayIndex >= 1 && dayIndex <= 4;
  }
  if (days.includes('tuesday - friday')) {
    return dayIndex >= 2 && dayIndex <= 5;
  }
  if (days.includes('tuesday - saturday')) {
    return dayIndex >= 2 && dayIndex <= 6;
  }
  return days.includes(dayName);
}

function formatYMD(dateObj: Date): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface LiveAvailabilityCalendarProps {
  doctor: Doctor | undefined;
  bookedSlots: BookedSlot[];
  selectedDate: string;
  selectedTimeSlot: string;
  onSelectDate: (dateStr: string) => void;
  onSelectTimeSlot: (slot: string) => void;
}

export const LiveAvailabilityCalendar: React.FC<LiveAvailabilityCalendarProps> = ({
  doctor,
  bookedSlots,
  selectedDate,
  selectedTimeSlot,
  onSelectDate,
  onSelectTimeSlot
}) => {
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  const initialMonth = useMemo(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split('-').map(Number);
      if (y && m) return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }, [selectedDate, today]);

  const [viewMonth, setViewMonth] = useState<Date>(initialMonth);

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  // Build calendar cells for current month view
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { date: Date | null; dateStr: string }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ date: null, dateStr: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      cells.push({ date: dateObj, dateStr: formatYMD(dateObj) });
    }
    return cells;
  }, [viewMonth]);

  // Map of date -> Set of booked timeSlots for the active doctor
  const bookedByDate = useMemo(() => {
    const map = new Map<string, Set<string>>();
    if (!doctor) return map;
    bookedSlots
      .filter((s) => s.doctorId === doctor.id)
      .forEach((s) => {
        if (!map.has(s.date)) {
          map.set(s.date, new Set());
        }
        map.get(s.date)!.add(s.timeSlot);
      });
    return map;
  }, [bookedSlots, doctor]);

  const selectedDateBookedSet = bookedByDate.get(selectedDate) || new Set<string>();
  const selectedDateObj = useMemo(() => {
    if (!selectedDate) return null;
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [selectedDate]);

  const isSelectedDateDoctorAvailable = selectedDateObj
    ? isDoctorAvailableOnDay(doctor, selectedDateObj)
    : true;

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));
  };

  const renderSlotGroup = (
    title: string,
    icon: React.ReactNode,
    slots: string[]
  ) => (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
        {icon}
        <span>{title}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {slots.map((slot) => {
          const isReserved = selectedDateBookedSet.has(slot);
          const isSelected = selectedTimeSlot === slot && !isReserved;
          const isDisabled = isReserved || !isSelectedDateDoctorAvailable;

          return (
            <motion.button
              type="button"
              key={slot}
              disabled={isDisabled}
              whileTap={!isDisabled ? { scale: 0.97 } : undefined}
              onClick={() => onSelectTimeSlot(slot)}
              className={`py-2 px-2.5 rounded-lg text-xs font-mono tabular-nums border text-center transition-colors flex items-center justify-center gap-1.5 ${
                isReserved
                  ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                  : !isSelectedDateDoctorAvailable
                  ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                  : isSelected
                  ? 'bg-emerald-700 text-white border-emerald-700 font-semibold'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60'
              }`}
            >
              {isReserved ? (
                <>
                  <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{slot}</span>
                </>
              ) : (
                <span>{slot}</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  const openSlotsCount = isSelectedDateDoctorAvailable
    ? ALL_TIME_SLOTS.length - selectedDateBookedSet.size
    : 0;

  return (
    <div className="space-y-6">
      {/* Month Calendar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-serif font-bold text-slate-900">{monthLabel}</h4>
            <p className="text-[11px] text-slate-500">
              {doctor
                ? `Schedule: ${doctor.availableDays} · ${doctor.availableHours}`
                : 'Select an attending doctor to view clinic schedule'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrevMonth}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Date Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map(({ date, dateStr }) => {
            if (!date) {
              return <div key={dateStr} className="h-12" />;
            }

            const isPast = date.getTime() < today.getTime();
            const isDocOnDuty = isDoctorAvailableOnDay(doctor, date);
            const bookedCount = bookedByDate.get(dateStr)?.size || 0;
            const openCount = Math.max(0, ALL_TIME_SLOTS.length - bookedCount);
            const isSelected = selectedDate === dateStr;
            const isDisabled = isPast || !isDocOnDuty || openCount === 0;

            return (
              <button
                type="button"
                key={dateStr}
                disabled={isDisabled}
                onClick={() => {
                  onSelectDate(dateStr);
                  // Clear selected time slot if it's booked on the newly picked date
                  if (bookedByDate.get(dateStr)?.has(selectedTimeSlot)) {
                    onSelectTimeSlot('');
                  }
                }}
                className={`h-12 rounded-lg border flex flex-col items-center justify-center transition-colors relative ${
                  isSelected
                    ? 'bg-emerald-700 text-white border-emerald-700 font-semibold'
                    : isDisabled
                    ? 'bg-slate-100/70 text-slate-400 border-transparent cursor-not-allowed'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50'
                }`}
              >
                <span className="text-xs font-mono tabular-nums leading-none">
                  {date.getDate()}
                </span>
                {!isPast && isDocOnDuty && (
                  <span
                    className={`text-[9px] font-mono tabular-nums mt-1 ${
                      isSelected ? 'text-emerald-100' : 'text-emerald-700'
                    }`}
                  >
                    {openCount} open
                  </span>
                )}
                {!isPast && !isDocOnDuty && (
                  <span className="text-[9px] text-slate-400 mt-1">Off</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-700 inline-block"></span>
            Selected Date
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white border border-slate-300 inline-block"></span>
            Clinic Open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 inline-block"></span>
            Doctor Off / Past
          </span>
        </div>
      </div>

      {/* Time Windows */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Clock className="w-4 h-4 text-emerald-700" />
            <span>
              Available Time Windows for{' '}
              <span className="font-mono text-emerald-800">{selectedDate || 'Selected Date'}</span>
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {isSelectedDateDoctorAvailable
              ? `${openSlotsCount} of ${ALL_TIME_SLOTS.length} open`
              : 'Physician off-duty'}
          </span>
        </div>

        {!isSelectedDateDoctorAvailable ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            {doctor?.name || 'This specialist'} is scheduled off-duty on this weekday ({doctor?.availableDays}). Please choose an available clinic day highlighted on the calendar above.
          </div>
        ) : (
          <div className="space-y-4">
            {renderSlotGroup('Morning Clinic', <Sun className="w-3.5 h-3.5 text-amber-600" />, CLINIC_TIME_SLOTS.morning)}
            {renderSlotGroup('Afternoon Clinic', <Sunset className="w-3.5 h-3.5 text-emerald-700" />, CLINIC_TIME_SLOTS.afternoon)}
            {renderSlotGroup('Evening Extended Hours', <Moon className="w-3.5 h-3.5 text-slate-600" />, CLINIC_TIME_SLOTS.evening)}
          </div>
        )}

        {selectedTimeSlot && !selectedDateBookedSet.has(selectedTimeSlot) && isSelectedDateDoctorAvailable && (
          <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Reserved preview: <strong className="font-mono">{selectedDate}</strong> at{' '}
              <strong className="font-mono">{selectedTimeSlot}</strong>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

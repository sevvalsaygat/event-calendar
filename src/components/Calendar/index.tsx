/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import type { ScheduleInstance } from "../../models/schedule";
import type { UserInstance } from "../../models/user";
import { updateAssignment } from "../../store/schedule/actions";
import { getSchedule } from "../../store/schedule/selector";

import FullCalendar from "@fullcalendar/react";

import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";

import type { EventInput } from "@fullcalendar/core/index.js";

// Import FullCalendar Turkish locale (English is default, no import needed)
import trLocale from "@fullcalendar/core/locales/tr";

import "../profileCalendar.scss";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import "dayjs/locale/tr";
import "dayjs/locale/en";

dayjs.extend(utc);
dayjs.extend(isSameOrBefore);

const EVENT_COLOR_CLASSES = [
  "bg-one",
  "bg-two",
  "bg-three",
  "bg-four",
  "bg-five",
  "bg-six",
  "bg-seven",
  "bg-eight",
  "bg-nine",
  "bg-ten",
  "bg-eleven",
  "bg-twelve",
  "bg-thirteen",
  "bg-fourteen",
  "bg-fifteen",
  "bg-sixteen",
  "bg-seventeen",
  "bg-eighteen",
  "bg-nineteen",
  "bg-twenty",
  "bg-twenty-one",
  "bg-twenty-two",
  "bg-twenty-three",
  "bg-twenty-four",
  "bg-twenty-five",
  "bg-twenty-six",
  "bg-twenty-seven",
  "bg-twenty-eight",
  "bg-twenty-nine",
  "bg-thirty",
  "bg-thirty-one",
  "bg-thirty-two",
  "bg-thirty-three",
  "bg-thirty-four",
  "bg-thirty-five",
  "bg-thirty-six",
  "bg-thirty-seven",
  "bg-thirty-eight",
  "bg-thirty-nine",
  "bg-forty",
];

const getStaffUniqueKey = (staffId: string, staffName: string): string => {
  return `${staffId}-${staffName}`;
};

const COLOR_CLASS_TO_HEX: Record<string, string> = {
  "bg-one": "#fcc729",
  "bg-two": "#ff8847",
  "bg-three": "#c0c033",
  "bg-four": "#32a852",
  "bg-five": "#32a8a2",
  "bg-six": "#327ba8",
  "bg-seven": "#3244a8",
  "bg-eight": "#5a32a8",
  "bg-nine": "#a832a4",
  "bg-ten": "#fffe88",
  "bg-eleven": "#c2068a",
  "bg-twelve": "#c28d06",
  "bg-thirteen": "#a2c206",
  "bg-fourteen": "#3bc206",
  "bg-fifteen": "#108f7c",
  "bg-sixteen": "#10278f",
  "bg-seventeen": "#51108f",
  "bg-eighteen": "#118f22",
  "bg-nineteen": "#620878",
  "bg-twenty": "#40690a",
  "bg-twenty-one": "#81f4cf",
  "bg-twenty-two": "#09aa1d",
  "bg-twenty-three": "#60d3e1",
  "bg-twenty-four": "#8de149",
  "bg-twenty-five": "#74db6c",
  "bg-twenty-six": "#47216b",
  "bg-twenty-seven": "#447804",
  "bg-twenty-eight": "#933862",
  "bg-twenty-nine": "#7ff932",
  "bg-thirty": "#2a7626",
  "bg-thirty-one": "#b6065f",
  "bg-thirty-two": "#52e6d3",
  "bg-thirty-three": "#c8b062",
  "bg-thirty-four": "#a749b7",
  "bg-thirty-five": "#c1e87c",
  "bg-thirty-six": "#13249d",
  "bg-thirty-seven": "#01c40b",
  "bg-thirty-eight": "#2e6332",
  "bg-thirty-nine": "#70ae19",
  "bg-forty": "#b3524c",
};

const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

type CalendarContainerProps = {
  schedule: ScheduleInstance;
  auth: UserInstance;
  selectedStaffId: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const CalendarContainer = ({ schedule: scheduleProp, auth, selectedStaffId: selectedStaffIdProp }: CalendarContainerProps) => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const scheduleFromRedux = useSelector(getSchedule);
  const schedule = scheduleFromRedux?.scheduleId ? scheduleFromRedux : scheduleProp;
  const calendarRef = useRef<FullCalendar>(null);

  // Update dayjs locale based on i18n language
  useEffect(() => {
    // Get base language code (e.g., 'tr' from 'tr-TR' or 'tr')
    const baseLang = i18n.language.split('-')[0];
    const locale = baseLang === 'tr' ? 'tr' : 'en';
    dayjs.locale(locale);
  }, [i18n.language]);

  const [events, setEvents] = useState<EventInput[]>([]);
  const [highlightedDates, setHighlightedDates] = useState<string[]>([]);
  const [pairDatesMap, setPairDatesMap] = useState<Record<string, string>>({});
  const [initialDate, setInitialDate] = useState<Date>(
    dayjs(schedule?.scheduleStartDate).toDate()
  );
  const [selectedEvent, setSelectedEvent] = useState<{
    staffName: string;
    shiftName: string;
    date: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  const staffColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (schedule?.staffs && schedule.staffs.length > 0) {
      const sortedStaffs = [...schedule.staffs].sort((a: any, b: any) => {
        const idCompare = a.id.localeCompare(b.id);
        if (idCompare !== 0) return idCompare;
        return a.name.localeCompare(b.name);
      });
      
      sortedStaffs.forEach((staff: any, index: number) => {
        const uniqueKey = getStaffUniqueKey(staff.id, staff.name);
        map[uniqueKey] = EVENT_COLOR_CLASSES[index % EVENT_COLOR_CLASSES.length];
      });
    }
    return map;
  }, [schedule?.staffs]);

  const getStaffColorClassById = (staffId?: string, staffName?: string): string => {
    if (!staffId) {
      return EVENT_COLOR_CLASSES[0];
    }
    
    if (staffName) {
      const uniqueKey = getStaffUniqueKey(staffId, staffName);
      return staffColorMap[uniqueKey] || EVENT_COLOR_CLASSES[0];
    }
    
    const staff = schedule?.staffs?.find((s: any) => s.id === staffId);
    if (staff) {
      const uniqueKey = getStaffUniqueKey(staff.id, staff.name);
      return staffColorMap[uniqueKey] || EVENT_COLOR_CLASSES[0];
    }
    
    return EVENT_COLOR_CLASSES[0];
  };

  const getPlugins = () => {
    const plugins = [dayGridPlugin];

    plugins.push(interactionPlugin);
    return plugins;
  };

  const getShiftById = (id: string) => {
    return schedule?.shifts?.find((shift: { id: string }) => id === shift.id);
  };

  const getStaffById = (id: string) => {
    return schedule?.staffs?.find((staff: { id: string }) => id === staff.id);
  };

  const validDates = () => {
    const dates = [];
    let currentDate = dayjs(schedule.scheduleStartDate);
    while (
      currentDate.isBefore(schedule.scheduleEndDate) ||
      currentDate.isSame(schedule.scheduleEndDate)
    ) {
      dates.push(currentDate.format("YYYY-MM-DD"));
      currentDate = currentDate.add(1, "day");
    }

    return dates;
  };

  const getDatesBetween = (startDate: string, endDate: string) => {
    const dates = [];
    const start = dayjs(startDate, "DD.MM.YYYY").toDate();
    const end = dayjs(endDate, "DD.MM.YYYY").toDate();
    const current = new Date(start);

    while (current <= end) {
      dates.push(dayjs(current).format("DD-MM-YYYY"));
      current.setDate(current.getDate() + 1);
    }

    return dates;
  };

  const generateStaffBasedCalendar = () => {
    const works: EventInput[] = [];

    const filteredAssignments = schedule?.assignments?.filter(
      (assign) => assign.staffId === selectedStaffIdProp
    ) || [];

    for (let i = 0; i < filteredAssignments.length; i++) {
      const assignment = filteredAssignments[i];
      
      if (!assignment?.shiftStart || !assignment?.shiftEnd) {
        continue;
      }

      let fixedStart = assignment.shiftStart.replace(/T0+(\d{1,2}):/, (_match, hour) => {
        return `T${hour.padStart(2, '0')}:`;
      });
      let fixedEnd = assignment.shiftEnd.replace(/T0+(\d{1,2}):/, (_match, hour) => {
        return `T${hour.padStart(2, '0')}:`;
      });

      const startDate = dayjs(fixedStart);
      const endDate = dayjs(fixedEnd);
      
      if (!startDate.isValid() || !endDate.isValid()) {
        continue;
      }

      const assignmentDate = startDate.format("YYYY-MM-DD");
      const isValidDate = validDates().includes(assignmentDate);

      const shift = getShiftById(assignment.shiftId);
      const title = shift?.name || t("shift");

      const staff = getStaffById(assignment.staffId);
      const colorClass = getStaffColorClassById(assignment.staffId, staff?.name);

      const work: EventInput = {
        id: assignment.id,
        title: title,
        start: fixedStart,
        end: fixedEnd,
        extendedProps: {
          staffId: assignment.staffId,
          shiftId: assignment.shiftId,
        },
        className: `event ${colorClass} ${
          assignment.isUpdated ? "highlight" : ""
        } ${!isValidDate ? "invalid-date" : ""}`,
      };
      works.push(work);
    }

    const offDays = schedule?.staffs?.find(
      (staff) => staff.id === selectedStaffIdProp
    )?.offDays;
    const dates = getDatesBetween(
      dayjs(schedule.scheduleStartDate).format("DD.MM.YYYY"),
      dayjs(schedule.scheduleEndDate).format("DD.MM.YYYY")
    );
    let highlightedDates: string[] = [];

    dates.forEach((date) => {
      const transformedDate = dayjs(date, "DD-MM-YYYY").format("DD.MM.YYYY");
      if (offDays?.includes(transformedDate)) highlightedDates.push(date);
    });

    const selectedStaff = schedule?.staffs?.find(
      (staff: any) => staff.id === selectedStaffIdProp
    );
    const pairList = selectedStaff?.pairList || [];
    const pairDates: Record<string, string> = {};

    pairList.forEach((pair: any) => {
      if (pair.startDate && pair.endDate && pair.staffId) {
        const pairDateRange = getDatesBetween(pair.startDate, pair.endDate);
        const pairedStaff = getStaffById(pair.staffId);
        const pairedStaffColorClass = getStaffColorClassById(pair.staffId, pairedStaff?.name);
        
        pairDateRange.forEach((date) => {
          pairDates[date] = pairedStaffColorClass;
        });
      }
    });

    setHighlightedDates(highlightedDates);
    setPairDatesMap(pairDates);
    setEvents(works);
  };

  useEffect(() => {
    if (selectedStaffIdProp && schedule?.assignments) {
      generateStaffBasedCalendar();
    }
  }, [JSON.stringify({selectedStaffIdProp, schedule})]);

  const RenderEventContent = ({ eventInfo }: any) => {
    return (
      <div className="event-content">
        <p>{eventInfo.event.title}</p>
      </div>
    );
  };

  const handleEventClick = (clickInfo: any) => {
    const event = clickInfo.event;
    const staffId = event.extendedProps?.staffId;
    const shiftId = event.extendedProps?.shiftId;

    const staff = getStaffById(staffId);
    const shift = getShiftById(shiftId);

    const startDate = dayjs(event.start);
    const endDate = dayjs(event.end);

    setSelectedEvent({
      staffName: staff?.name || t("unknownStaff"),
      shiftName: shift?.name || event.title || t("unknownShift"),
      date: startDate.format("DD.MM.YYYY"),
      startTime: startDate.format("HH:mm"),
      endTime: endDate.format("HH:mm"),
    });
  };

  const handleEventDrop = (dropInfo: any) => {
    const event = dropInfo.event;
    const assignmentId = event.id;

    const currentSchedule = scheduleFromRedux?.scheduleId ? scheduleFromRedux : scheduleProp;
    const originalAssignment = currentSchedule?.assignments?.find(
      (assign: any) => assign.id === assignmentId
    );

    if (!originalAssignment) {
      return;
    }

    const originalStart = dayjs(originalAssignment.shiftStart);
    const originalEnd = dayjs(originalAssignment.shiftEnd);

    const newDate = dayjs(dropInfo.event.start);

    const newShiftStart = newDate
      .hour(originalStart.hour())
      .minute(originalStart.minute())
      .second(originalStart.second())
      .millisecond(0)
      .toISOString();

    const duration = originalEnd.diff(originalStart, "millisecond");

    const newShiftEnd = dayjs(newShiftStart)
      .add(duration, "millisecond")
      .toISOString();

    dispatch(
      updateAssignment({
        assignmentId,
        shiftStart: newShiftStart,
        shiftEnd: newShiftEnd,
      }) as any
    );
  };

  return (
    <div className="calendar-section">
      <div className="calendar-wrapper">
        <FullCalendar
          ref={calendarRef}
          locale={i18n.language.split('-')[0] === 'tr' ? trLocale : undefined}
          plugins={getPlugins()}
          height="auto"
          handleWindowResize={true}
          selectable={true}
          editable={true}
          eventOverlap={true}
          eventDurationEditable={false}
          initialView="dayGridMonth"
          initialDate={initialDate}
          events={events}
          firstDay={1}
          dayMaxEventRows={4}
          fixedWeekCount={true}
          showNonCurrentDates={true}
          eventContent={(eventInfo: any) => (
            <RenderEventContent eventInfo={eventInfo} />
          )}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          datesSet={(info: any) => {
            // Use setTimeout to ensure buttons are updated after FullCalendar renders
            setTimeout(() => {
              const prevButton = document.querySelector(
                ".fc-prev-button"
              ) as HTMLButtonElement;
              const nextButton = document.querySelector(
                ".fc-next-button"
              ) as HTMLButtonElement;
              const todayButton = document.querySelector(
                ".fc-today-button"
              ) as HTMLButtonElement;

              // Update initial date if needed
              if (
                calendarRef?.current?.getApi().getDate() &&
                !dayjs(schedule?.scheduleStartDate).isSame(
                  calendarRef?.current?.getApi().getDate()
                )
              )
                setInitialDate(calendarRef?.current?.getApi().getDate());

              // Always ensure Today button is enabled - it should never be disabled
              if (todayButton) {
                todayButton.disabled = false;
              }

              // Only manage Previous/Next buttons if schedule data is available
              if (schedule?.scheduleStartDate && schedule?.scheduleEndDate) {
                try {
                  // Get the first day of the currently visible month
                  const viewStartDate = dayjs(info.start).startOf('month');
                  // Get the first day of the schedule start month
                  const scheduleStartDate = dayjs(schedule.scheduleStartDate).startOf('month');
                  
                  // Get the last day of the currently visible month
                  const viewEndDate = dayjs(info.end).subtract(1, 'day').startOf('month');
                  // Get the first day of the schedule end month
                  const scheduleEndDate = dayjs(schedule.scheduleEndDate).startOf('month');

                  // Only disable Previous if we're viewing the exact first month or earlier
                  // Use isSameOrBefore to catch the exact boundary
                  const isAtStart = viewStartDate.isSameOrBefore(scheduleStartDate);

                  // Only disable Next if we're viewing the exact last month or later
                  // Use isSameOrAfter to catch the exact boundary
                  const isAtEnd = viewEndDate.isSameOrAfter(scheduleEndDate);

                  // Update Previous button state
                  if (prevButton) {
                    prevButton.disabled = isAtStart;
                  }

                  // Update Next button state
                  if (nextButton) {
                    nextButton.disabled = isAtEnd;
                  }
                } catch (error) {
                  // If there's any error in calculation, keep all buttons enabled
                  console.warn('Error calculating button states:', error);
                  if (prevButton) prevButton.disabled = false;
                  if (nextButton) nextButton.disabled = false;
                }
              } else {
                // If schedule data not available yet, keep all buttons enabled
                if (prevButton) prevButton.disabled = false;
                if (nextButton) nextButton.disabled = false;
              }
            }, 0);
          }}
          dayCellContent={({ date }) => {
            const found = validDates().includes(
              dayjs(date).format("YYYY-MM-DD")
            );
            const isHighlighted = highlightedDates.includes(
              dayjs(date).format("DD-MM-YYYY")
            );
            const dateKey = dayjs(date).format("DD-MM-YYYY");
            const isPairDate = pairDatesMap[dateKey];
            const pairColorClass = isPairDate ? pairDatesMap[dateKey] : null;
            const pairColor = pairColorClass ? COLOR_CLASS_TO_HEX[pairColorClass] : null;

            return (
              <div
                className={`${found ? "" : "date-range-disabled"} ${
                  isHighlighted ? "highlighted-date-orange" : ""
                } ${isPairDate ? "highlightedPair" : ""}`}
                style={
                  isPairDate && pairColor
                    ? { borderBottomColor: hexToRgba(pairColor, 0.5) }
                    : undefined
                }
              >
                {dayjs(date).date()}
              </div>
            );
          }}
        />
      </div>
      {selectedEvent && (
        <div className="event-modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="event-modal" onClick={(e) => e.stopPropagation()}>
            <div className="event-modal-header">
              <h3>{t("eventDetails")}</h3>
              <button
                className="event-modal-close"
                onClick={() => setSelectedEvent(null)}
                aria-label={t("close")}
              >
                ×
              </button>
            </div>
            <div className="event-modal-content">
              <div className="event-detail-row">
                <span className="event-detail-label">{t("staffName")}:</span>
                <span className="event-detail-value">{selectedEvent.staffName}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">{t("shiftName")}:</span>
                <span className="event-detail-value">{selectedEvent.shiftName}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">{t("date")}:</span>
                <span className="event-detail-value">{selectedEvent.date}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">{t("startTime")}:</span>
                <span className="event-detail-value">{selectedEvent.startTime}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">{t("endTime")}:</span>
                <span className="event-detail-value">{selectedEvent.endTime}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarContainer;

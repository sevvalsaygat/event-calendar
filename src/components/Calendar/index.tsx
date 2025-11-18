/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import type { ScheduleInstance } from "../../models/schedule";
import type { UserInstance } from "../../models/user";
import { updateAssignment } from "../../store/schedule/actions";
import { getSchedule } from "../../store/schedule/selector";

import FullCalendar from "@fullcalendar/react";

import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";

import type { EventInput } from "@fullcalendar/core/index.js";

import "../profileCalendar.scss";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";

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

// Helper function to create a unique key from staff ID and name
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
};

const CalendarContainer = ({ schedule: scheduleProp, auth }: CalendarContainerProps) => {
  const dispatch = useDispatch();
  // Get schedule from Redux selector to ensure we have the latest state
  const scheduleFromRedux = useSelector(getSchedule);
  // Use Redux schedule if available (has scheduleId), otherwise fall back to prop
  const schedule = scheduleFromRedux?.scheduleId ? scheduleFromRedux : scheduleProp;
  const calendarRef = useRef<FullCalendar>(null);

  const [events, setEvents] = useState<EventInput[]>([]);
  const [highlightedDates, setHighlightedDates] = useState<string[]>([]);
  const [pairDatesMap, setPairDatesMap] = useState<Record<string, string>>({});
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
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
      // Sort staff by ID first, then by name for consistent ordering
      const sortedStaffs = [...schedule.staffs].sort((a: any, b: any) => {
        const idCompare = a.id.localeCompare(b.id);
        if (idCompare !== 0) return idCompare;
        return a.name.localeCompare(b.name);
      });
      
      // Use unique key (ID + name) for color assignment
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
    
    // If staffName is provided, use unique key; otherwise try to find staff by ID
    if (staffName) {
      const uniqueKey = getStaffUniqueKey(staffId, staffName);
      return staffColorMap[uniqueKey] || EVENT_COLOR_CLASSES[0];
    }
    
    // Fallback: try to find staff by ID to get name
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
      (assign) => assign.staffId === selectedStaffId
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
      const title = shift?.name || "Shift";

      // Get staff name for unique color assignment
      const staff = getStaffById(assignment.staffId);
      // Use staff color from staffColorMap to ensure each staff member has a unique color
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
      (staff) => staff.id === selectedStaffId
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
      (staff: any) => staff.id === selectedStaffId
    );
    const pairList = selectedStaff?.pairList || [];
    const pairDates: Record<string, string> = {};

    pairList.forEach((pair: any) => {
      if (pair.startDate && pair.endDate && pair.staffId) {
        const pairDateRange = getDatesBetween(pair.startDate, pair.endDate);
        // Get staff name for unique color assignment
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
    if (schedule?.staffs && schedule.staffs.length > 0) {
      const firstStaffId = schedule.staffs[0].id;
      if (!selectedStaffId) {
        setSelectedStaffId(firstStaffId);
      }
    }
  }, [JSON.stringify({schedule})]);

  useEffect(() => {
    if (selectedStaffId && schedule?.assignments) {
      generateStaffBasedCalendar();
    }
  }, [JSON.stringify({selectedStaffId, schedule})]);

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
      staffName: staff?.name || "Unknown Staff",
      shiftName: shift?.name || event.title || "Unknown Shift",
      date: startDate.format("DD.MM.YYYY"),
      startTime: startDate.format("HH:mm"),
      endTime: endDate.format("HH:mm"),
    });
  };

  const handleEventDrop = (dropInfo: any) => {
    const event = dropInfo.event;
    const assignmentId = event.id;

    // Get the original assignment from Redux schedule data
    const currentSchedule = scheduleFromRedux?.scheduleId ? scheduleFromRedux : scheduleProp;
    const originalAssignment = currentSchedule?.assignments?.find(
      (assign: any) => assign.id === assignmentId
    );

    if (!originalAssignment) {
      return;
    }

    // Parse the original assignment times
    const originalStart = dayjs(originalAssignment.shiftStart);
    const originalEnd = dayjs(originalAssignment.shiftEnd);

    // Get the new date from the dropped event (FullCalendar updates the event's date)
    const newDate = dayjs(dropInfo.event.start);

    // Preserve the original time (hours, minutes, seconds) but use the new date
    const newShiftStart = newDate
      .hour(originalStart.hour())
      .minute(originalStart.minute())
      .second(originalStart.second())
      .millisecond(0)
      .toISOString();

    // Calculate the duration between original start and end to preserve it
    const duration = originalEnd.diff(originalStart, "millisecond");

    // Apply the same duration to the new start time
    const newShiftEnd = dayjs(newShiftStart)
      .add(duration, "millisecond")
      .toISOString();

    // Dispatch the update action to Redux to persist the change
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
        <div className="staff-list">
          {schedule?.staffs?.map((staff: any) => (
            <div
              key={staff.id}
              onClick={() => setSelectedStaffId(staff.id)}
              className={`staff ${
                staff.id === selectedStaffId ? "active" : ""
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
              >
                <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17-62.5t47-43.5q60-30 124.5-46T480-440q67 0 131.5 16T736-378q30 15 47 43.5t17 62.5v112H160Zm320-400q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm160 228v92h80v-32q0-11-5-20t-15-14q-14-8-29.5-14.5T640-332Zm-240-21v53h160v-53q-20-4-40-5.5t-40-1.5q-20 0-40 1.5t-40 5.5ZM240-240h80v-92q-15 5-30.5 11.5T260-306q-10 5-15 14t-5 20v32Zm400 0H320h320ZM480-640Z" />
              </svg>
              <span>{staff.name}</span>
            </div>
          ))}
        </div>
        <FullCalendar
          ref={calendarRef}
          locale={auth.language}
          plugins={getPlugins()}
          contentHeight={400}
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
            const prevButton = document.querySelector(
              ".fc-prev-button"
            ) as HTMLButtonElement;
            const nextButton = document.querySelector(
              ".fc-next-button"
            ) as HTMLButtonElement;

            if (
              calendarRef?.current?.getApi().getDate() &&
              !dayjs(schedule?.scheduleStartDate).isSame(
                calendarRef?.current?.getApi().getDate()
              )
            )
              setInitialDate(calendarRef?.current?.getApi().getDate());

            const startDiff = dayjs(info.start)
              .utc()
              .diff(
                dayjs(schedule.scheduleStartDate).subtract(1, "day").utc(),
                "days"
              );
            const endDiff = dayjs(dayjs(schedule.scheduleEndDate)).diff(
              info.end,
              "days"
            );
            if (startDiff < 0 && startDiff > -35) prevButton.disabled = true;
            else prevButton.disabled = false;

            if (endDiff < 0 && endDiff > -32) nextButton.disabled = true;
            else nextButton.disabled = false;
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
              <h3>Event Details</h3>
              <button
                className="event-modal-close"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="event-modal-content">
              <div className="event-detail-row">
                <span className="event-detail-label">Staff Name:</span>
                <span className="event-detail-value">{selectedEvent.staffName}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">Shift Name:</span>
                <span className="event-detail-value">{selectedEvent.shiftName}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">Date:</span>
                <span className="event-detail-value">{selectedEvent.date}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">Start Time:</span>
                <span className="event-detail-value">{selectedEvent.startTime}</span>
              </div>
              <div className="event-detail-row">
                <span className="event-detail-label">End Time:</span>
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

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import ProfileCard from "../Profile";
import CalendarContainer from "../Calendar";
import Sidebar from "../Sidebar";

import { useSelector } from "react-redux";
import { getAuthUser } from "../../store/auth/selector";
import { getSchedule } from "../../store/schedule/selector";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchSchedule } from "../../store/schedule/actions";
import { setProfile } from "../../store/auth/actions";

import "../profileCalendar.scss";

const ProfileCalendar = () => {
  const dispatch = useDispatch();

  const auth = useSelector(getAuthUser);
  const schedule = useSelector(getSchedule);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(setProfile() as any);
    dispatch(fetchSchedule() as any);
  }, []);

  useEffect(() => {
    if (schedule?.staffs && schedule.staffs.length > 0 && !selectedStaffId) {
      setSelectedStaffId(schedule.staffs[0].id);
    }
  }, [schedule?.staffs]);

  const handleStaffSelect = (staffId: string) => {
    setSelectedStaffId(staffId);
  };

  return (
    <div className="profile-calendar-container">
      <Sidebar
        schedule={schedule}
        selectedStaffId={selectedStaffId}
        onStaffSelect={handleStaffSelect}
      />
      <div className="right-content-area">
        <ProfileCard profile={auth} />
        <CalendarContainer
          schedule={schedule}
          auth={auth}
          selectedStaffId={selectedStaffId}
        />
      </div>
    </div>
  );
};

export default ProfileCalendar;

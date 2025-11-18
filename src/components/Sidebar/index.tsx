/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import type { ScheduleInstance } from "../../models/schedule";
import "./sidebar.scss";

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

const getStaffUniqueKey = (staffId: string, staffName: string): string => {
  return `${staffId}-${staffName}`;
};

type SidebarProps = {
  schedule: ScheduleInstance;
  selectedStaffId: string | null;
  onStaffSelect: (staffId: string) => void;
};

const Sidebar = ({ schedule, selectedStaffId, onStaffSelect }: SidebarProps) => {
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

  const getStaffColor = (staffId: string, staffName: string): string => {
    const uniqueKey = getStaffUniqueKey(staffId, staffName);
    const colorClass = staffColorMap[uniqueKey] || EVENT_COLOR_CLASSES[0];
    return COLOR_CLASS_TO_HEX[colorClass] || COLOR_CLASS_TO_HEX["bg-one"];
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img 
          src="/logo.png" 
          alt="Staff Logo" 
          className="sidebar-logo"
        />
      </div>
      <div className="sidebar-divider"></div>
      <div className="sidebar-content">
        {schedule?.staffs?.map((staff: any) => {
          const staffColor = getStaffColor(staff.id, staff.name);
          
          return (
            <div
              key={staff.id}
              onClick={() => onStaffSelect(staff.id)}
              className={`sidebar-staff-item ${
                staff.id === selectedStaffId ? "active" : ""
              }`}
            >
              <div
                className="staff-color-dot"
                style={{ backgroundColor: staffColor }}
              />
              <span>{staff.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;


/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ScheduleInstance } from "../../models/schedule";
import "./sidebar.scss";

type SidebarProps = {
  schedule: ScheduleInstance;
  selectedStaffId: string | null;
  onStaffSelect: (staffId: string) => void;
};

const Sidebar = ({ schedule, selectedStaffId, onStaffSelect }: SidebarProps) => {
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
        {schedule?.staffs?.map((staff: any) => (
          <div
            key={staff.id}
            onClick={() => onStaffSelect(staff.id)}
            className={`sidebar-staff-item ${
              staff.id === selectedStaffId ? "active" : ""
            }`}
          >
            <span>{staff.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;


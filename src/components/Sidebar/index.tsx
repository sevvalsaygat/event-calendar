/* eslint-disable @typescript-eslint/no-explicit-any */
import { useTranslation } from "react-i18next";
import type { ScheduleInstance } from "../../models/schedule";
import "./sidebar.scss";

type SidebarProps = {
  schedule: ScheduleInstance;
  selectedStaffId: string | null;
  onStaffSelect: (staffId: string) => void;
};

const Sidebar = ({ schedule, selectedStaffId, onStaffSelect }: SidebarProps) => {
  const { t } = useTranslation();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img 
          src="/logo.png" 
          alt={t("staffLogo")} 
          className="sidebar-logo"
        />
      </div>
      <div className="sidebar-divider"></div>
      <h2 className="sidebar-heading">
        <svg
          className="sidebar-heading-icon"
          xmlns="http://www.w3.org/2000/svg"
          height="18px"
          viewBox="0 -960 960 960"
          width="18px"
        >
          <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17-62.5t47-43.5q60-30 124.5-46T480-440q67 0 131.5 16T736-378q30 15 47 43.5t17 62.5v112H160Zm320-400q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm160 228v92h80v-32q0-11-5-20t-15-14q-14-8-29.5-14.5T640-332Zm-240-21v53h160v-53q-20-4-40-5.5t-40-1.5q-20 0-40 1.5t-40 5.5ZM240-240h80v-92q-15 5-30.5 11.5T260-306q-10 5-15 14t-5 20v32Zm400 0H320h320ZM480-640Z" />
        </svg>
        <span>{t("staffMembers")}</span>
      </h2>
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


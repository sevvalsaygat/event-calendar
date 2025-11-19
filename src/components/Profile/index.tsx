import type { UserInstance } from "../../models/user";
import "../profileCalendar.scss";

type ProfileCardProps = {
    profile: UserInstance;
};

const ProfileCard = ({ profile }: ProfileCardProps) => {
  return (
    <div className="profile-section">
      <div className="profile-info">
        <h2>Welcome, {profile?.name}</h2>
      </div>
    </div>
  );
};

export default ProfileCard;
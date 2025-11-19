import { useTranslation } from "react-i18next";
import type { UserInstance } from "../../models/user";
import "../profileCalendar.scss";

type ProfileCardProps = {
    profile: UserInstance;
};

const ProfileCard = ({ profile }: ProfileCardProps) => {
  const { t } = useTranslation();

  return (
    <div className="profile-section">
      <div className="profile-info">
        <h2>{t("welcome")}, {profile?.name}</h2>
      </div>
    </div>
  );
};

export default ProfileCard;
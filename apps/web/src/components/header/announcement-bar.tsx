import { ANNOUNCEMENT } from "../../content/site";
import { SmartLink } from "../button-link";

export function AnnouncementBar() {
  return (
    <div className="announcement-wrap">
      <div className="shell">
        <p className="announcement">
          {ANNOUNCEMENT.prefix} <SmartLink href={ANNOUNCEMENT.href}>{ANNOUNCEMENT.label}</SmartLink>
        </p>
      </div>
    </div>
  );
}

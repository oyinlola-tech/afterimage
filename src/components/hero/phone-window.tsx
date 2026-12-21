import { PHONE_VIEW, REQUEST_ID } from "../../content/demo";
import { Icon } from "../icon";
import { LogoMark } from "../logo";

export function PhoneWindow() {
  return (
    <div className="phone">
      <div className="phone-screen">
        <div className="phone-status">
          <span>3:33</span>
          <span className="phone-island" />
          <span className="phone-signal" />
        </div>
        <div className="phone-header">
          <Icon name="history" />
          <span>Assistant</span>
          <span />
        </div>
        <div className="phone-center">
          <span className="phone-mark">
            <LogoMark size={16} invert />
          </span>
          <p>
            {PHONE_VIEW.greeting}
            <br />
            {PHONE_VIEW.prompt}
          </p>
          <div className="phone-chips">
            {PHONE_VIEW.chips.map((chip) => (
              <span key={chip}>{chip}</span>
            ))}
          </div>
        </div>
        <div className="phone-input">Ask about {REQUEST_ID}…</div>
      </div>
    </div>
  );
}

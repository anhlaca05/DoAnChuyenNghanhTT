import { iconText } from "./du-lieu";

export const Icon = ({ name }) => (
  <span className="icon" aria-hidden="true">
    {iconText[name] || "â€¢"}
  </span>
);
export const Status = ({ children, tone = "neutral" }) => (
  <span className={"status " + tone}>{children}</span>
);

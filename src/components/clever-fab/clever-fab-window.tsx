import { CleverFABHeader } from "@/components/clever-fab/clever-fab-header";
import { CleverFABMessages } from "@/components/clever-fab/clever-fab-messages";
import { CleverFABInput } from "@/components/clever-fab/clever-fab-input";

export function CleverFABWindow() {
  return (
    <div className="clever-fab-window clever-fab-slide-in">
      <div className="clever-fab-messages">
        <CleverFABHeader />
        <CleverFABMessages />
        <CleverFABInput />
      </div>
    </div>
  );
}

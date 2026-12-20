import { useState, type FormEvent } from "react";
import { ResurrectionResolution, type ResolveResurrectionInput } from "@afterimage/contracts";

export function ResurrectionResolutionForm({ eventId, disabled, onResolve }: {
  eventId: string;
  disabled: boolean;
  onResolve: (input: ResolveResurrectionInput) => void;
}) {
  const [resolution, setResolution] = useState<ResolveResurrectionInput["resolution"] | "">("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (resolution) onResolve({ eventId, resolution });
  }
  return (
    <form className="console-lifecycle-form" onSubmit={submit}>
      <label>Operator classification
        <select disabled={disabled} value={resolution} required onChange={(event) => {
          const value = Object.values(ResurrectionResolution).find((item) => item === event.target.value);
          setResolution(value ?? "");
        }}>
          <option value="">Select classification</option>
          {Object.values(ResurrectionResolution).map((value) => (
            <option key={value} value={value}>{value.replaceAll("_", " ")}</option>
          ))}
        </select>
      </label>
      <button className="console-button" disabled={disabled || !resolution} type="submit">Record classification</button>
      <p className="console-muted">Records an assessment only. This action cannot be changed.</p>
    </form>
  );
}

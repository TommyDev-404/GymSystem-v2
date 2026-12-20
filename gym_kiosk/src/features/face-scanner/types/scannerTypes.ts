import type { ViewProps } from "react-native";
import type { Event } from "@/local_db/repositories/eventRepository";

export type StampingSessionType = "event" | "flag_ceremony" | "both";

export type StampType =
  | "morning_in"
  | "morning_out"
  | "afternoon_in"
  | "afternoon_out"
  | "morning_out_afternoon_in";

export type ActiveEventStatus =
  | "loading"
  | "active"
  | "none"
  | "multiple"
  | "error";

export type ScannerStatus =
  | "ready"
  | "processing"
  | "success"
  | "error";


export type ScannerState =
  | "MOVE_CLOSER"
  | "HOLD_STILL"
  | "SEARCHING"
  | "MATCHED"
  | "NO_MATCH"
  | "EMPTY_LIBRARY"
  | "NO_FACE";

export type StudentRecognizedEvent = {
  nativeEvent: {
    studentId: string;
  };
};

export type ScannerStateEvent = {
  nativeEvent: {
    state: ScannerState;
  };
};

export type FaceRecognitionViewProps = ViewProps & {
  onStudentRecognized?: (event: StudentRecognizedEvent) => void;
  onScannerState?: (event: ScannerStateEvent) => void;
};

export const STAMPING_MODES: {
  label: string;
  value: StampType;
}[] = [
  { label: "Morning In", value: "morning_in" },
  { label: "Morning Out", value: "morning_out" },
  { label: "Afternoon In", value: "afternoon_in" },
  { label: "Afternoon Out", value: "afternoon_out" },
  {
    label: "Morning Out + Afternoon In",
    value: "morning_out_afternoon_in",
  },
];

export const STAMP_COLUMNS: Record<StampType, string[]> = {
  morning_in: ["morning_in"],
  morning_out: ["morning_out"],
  afternoon_in: ["afternoon_in"],
  afternoon_out: ["afternoon_out"],
  morning_out_afternoon_in: ["morning_out", "afternoon_in"],
};

export const COLUMN_LABELS: Record<string, string> = {
  morning_in: "Morning In",
  morning_out: "Morning Out",
  afternoon_in: "Afternoon In",
  afternoon_out: "Afternoon Out",
};

export function formatEventDate(value: string): string {
  return value.includes("T") ? value.slice(0, 10) : value;
}

export function formatEventTime(value: string): string {
  return value.includes("T") ? value.slice(11, 16) : value.slice(0, 5);
}

export type ScannerEventHeaderProps = {
  event: Event | null;
  status: ActiveEventStatus;
  title: string;
  message: string;
};

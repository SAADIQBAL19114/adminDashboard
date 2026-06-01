export type Role = "user" | "moderator";

export interface ManagedUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
  requiresPasswordReset?: boolean;
}

export interface Question {
  _id: string;
  qId: string;
  order: number;
  label: string;
  image: string | null;
  video: string | null;
  videoDuration: number | null;
  choices: string[];
}

export interface DemographicFieldOption { value: string; label: string; }
export interface DemographicField {
  _id: string;
  fieldId: string;
  order: number;
  label: string;
  type: string;
  options: DemographicFieldOption[];
}

export interface ActivityLog {
  _id: string;
  action: string;
  actorEmail: string | null;
  actorRole: string | null;
  details: string;
  ip: string | null;
  createdAt: string;
}

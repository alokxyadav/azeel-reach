export const INDUSTRIES = [
  "AI and ML", "SaaS", "FinTech", "EdTech", "HealthTech", "Developer Tools",
  "E-commerce", "Cybersecurity", "DeepTech", "ClimateTech", "Other",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const STAGES = ["Pre-seed", "Seed", "Series A", "Series B+", "Growth", "Unknown"] as const;
export const OPPORTUNITIES = ["Internship", "Full-time job", "Research collaboration", "Professional networking"] as const;
export type Opportunity = (typeof OPPORTUNITIES)[number];

/** How strongly a record's facts are backed. */
export type Verification = "verified" | "public" | "inferred" | "unverified";

/** Email verification ladder (see docs/METHODOLOGY.md section 3). Higher index of evidence != mailbox proof. */
export type EmailStatus =
  | "publicly_listed" | "syntax_valid" | "mx_checked" | "third_party"
  | "unverified" | "invalid" | "unknown";

export interface Startup {
  id: string;
  name: string;
  website: string;
  industry: Industry;
  location: string;
  description: string;
  product: string;
  founded_year: number | null;
  stage: string | null;
  source_url: string;
  researched_on: string | null;
  verification: Verification;
}

export interface Founder {
  id: string;
  startup_id: string;
  name: string;
  role: string;
  background: string;
  profile_url: string | null;
  email: string | null;
  email_status: EmailStatus;
  email_source_url: string | null;
  source_url: string;
  verification: Verification;
  /** Colleges/schools, only if listed on the cited source. */
  alma_mater?: string[];
  /** Public interests, hometown, communities: only from the cited source. Used for shared-connection hooks. */
  affinities?: string[];
}

export interface Directory { startups: Startup[]; founders: Founder[]; source: "supabase" | "seed"; }

export interface Project { name: string; description: string; tech: string[]; }
export interface Experience { role: string; org: string; description: string; }

export interface Preferences {
  opportunity_types: Opportunity[];
  industries: Industry[];
  locations: string[];
  stages: string[];
}

export interface Weights {
  skills: number; industry: number; experience: number; product: number; role: number; location: number;
}
export const DEFAULT_WEIGHTS: Weights = { skills: 30, industry: 20, experience: 20, product: 15, role: 10, location: 5 };

export interface Profile {
  full_name: string;
  email: string;
  college: string;
  graduation_year: number | null;
  location: string;
  headline: string;
  hometown: string;
  high_school: string;
  activities: string[];
  education: string;
  skills: string[];
  projects: Project[];
  experience: Experience[];
  achievements: string[];
  interests: string[];
  preferences: Preferences;
  weights: Weights;
  onboarding_completed: boolean;
}

export const EMPTY_PROFILE: Profile = {
  full_name: "", email: "", college: "", graduation_year: null, location: "", headline: "", hometown: "", high_school: "", activities: [],
  education: "", skills: [], projects: [], experience: [], achievements: [], interests: [],
  preferences: { opportunity_types: ["Internship"], industries: [], locations: [], stages: [] },
  weights: DEFAULT_WEIGHTS, onboarding_completed: false,
};

export interface MatchResult {
  founder_id: string;
  startup_id: string;
  score: number; // 0-100 relevance score. NOT a hiring probability.
  breakdown: Record<keyof Weights, number>; // each 0-100
  reasons: string[];
  /** What the user and this founder have in common, from sourced data only. */
  connections: string[];
  overlapping_skills: string[];
  relevant_projects: string[];
}

export type OutreachStatus =
  | "Discovered" | "Saved" | "Draft created" | "Reviewed" | "Test sent"
  | "Follow-up required" | "Replied (manual)" | "Closed";
export const OUTREACH_STATUSES: OutreachStatus[] = [
  "Discovered", "Saved", "Draft created", "Reviewed", "Test sent", "Follow-up required", "Replied (manual)", "Closed",
];

export interface EmailDraft {
  id: string;
  founder_id: string;
  opportunity_type: Opportunity;
  tone: Tone;
  subject: string;
  body: string;
  engine: "ollama" | "template" | "manual";
  status: "draft" | "reviewed" | "test_sent";
  updated_at: string;
}
export type Tone = "professional" | "warm" | "direct";

export interface OutreachRecord {
  founder_id: string;
  status: OutreachStatus;
  notes: string;
  next_action: string;
  follow_up_on: string | null;
  last_activity_at: string;
}

export interface OutreachEvent { id: string; founder_id: string; kind: string; detail: string; created_at: string; }

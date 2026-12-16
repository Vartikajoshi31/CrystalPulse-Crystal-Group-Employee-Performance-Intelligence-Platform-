export type UserRole = "manager" | "employee";

export type Department =
  | "Engineering"
  | "Human Resources"
  | "Finance"
  | "Marketing"
  | "Operations"
  | "Sales";

export type ReviewStatus = "draft" | "submitted";
export type GoalStatus = "Not Started" | "In Progress" | "Completed";
export type PerformanceDimension = "Output Quality" | "Attendance" | "Teamwork";

export interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  department: Department;
  designation: string;
  role: UserRole;
  created_at: string;
}

export interface Review {
  id: string;
  employee_id: string;
  manager_id: string;
  review_month: string; // YYYY-MM-01
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  overall_score: number;
  comment: string;
  ai_summary?: string | null;
  ai_strengths?: string[] | null;
  ai_improvements?: string[] | null;
  ai_goals?: string[] | null;
  status?: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface DevelopmentGoal {
  id: string;
  employee_id: string;
  manager_id: string;
  review_id?: string | null;
  title: string;
  description: string;
  dimension: PerformanceDimension;
  target_month: string; // YYYY-MM-01
  status: GoalStatus;
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: "review_submitted" | "goal_created" | "goal_updated" | "reminder";
  is_read: boolean;
  created_at: string;
}

export interface EmployeeWithStats extends Employee {
  latest_score: number | null;
  previous_score: number | null;
  last_review_date: string | null;
  review_status: "Completed" | "Draft" | "Pending";
  reviews_count: number;
}

export interface AIFeedbackResult {
  summary: string;
  strengths: string[];
  improvements: string[];
  goals: string[];
  employeeFeedback: string;
  talkingPoints?: string[];
  insufficientEvidenceNote?: string;
  isFallback?: boolean;
}

export interface AIGrowthInsightsResult {
  overview: string;
  dimensionTrends: {
    dimension: string;
    trend: "improving" | "declining" | "stable" | "insufficient_data";
    note: string;
  }[];
  consistentStrengths: string[];
  attentionAreas: string[];
  nextMonthActions: string[];
  latestVsPrevious: string;
  isFallback?: boolean;
}

export interface AIManagerFocusResult {
  headline: string;
  lowestDimension: {
    dimension: string;
    average: number;
    recommendation: string;
  };
  supportNeeded: {
    employeeName: string;
    reason: string;
  }[];
  strongTeams: string[];
  repeatedThemes: string[];
  coachingActions: string[];
  isFallback?: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  employee_code: string;
  department: Department;
  designation: string;
}

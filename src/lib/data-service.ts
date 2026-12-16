import { supabase, isSupabaseConfigured } from "./supabase";
import { DEMO_EMPLOYEES, DEMO_GOALS, DEMO_NOTIFICATIONS, DEMO_REVIEWS } from "./demo-data";
import {
  AppNotification,
  DevelopmentGoal,
  Employee,
  GoalStatus,
  PerformanceDimension,
  Review,
  ReviewStatus,
} from "@/types";

const DEMO_REVIEWS_KEY = "crystalpulse_demo_reviews_v2";
const DEMO_GOALS_KEY = "crystalpulse_demo_goals_v1";
const DEMO_NOTIFS_KEY = "crystalpulse_demo_notifs_v1";

function getLocal<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T[];
  } catch {
    return fallback;
  }
}

function setLocal<T>(key: string, data: T[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

function getDemoReviews(): Review[] {
  return getLocal<Review>(DEMO_REVIEWS_KEY, DEMO_REVIEWS).map((r) => ({
    ...r,
    status: r.status ?? "submitted",
  }));
}

export async function fetchEmployees(): Promise<Employee[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .order("employee_code", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as Employee[];
  }
  return DEMO_EMPLOYEES;
}

export async function fetchReviews(includeDrafts = true): Promise<Review[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from("reviews")
      .select("*")
      .order("review_month", { ascending: false });
    if (!includeDrafts) {
      query = query.eq("status", "submitted");
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as Review[];
  }
  const all = getDemoReviews();
  const filtered = includeDrafts ? all : all.filter((r) => r.status === "submitted");
  return [...filtered].sort((a, b) => b.review_month.localeCompare(a.review_month));
}

export async function fetchEmployeeReviews(
  employeeId: string,
  publishedOnly = true
): Promise<Review[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from("reviews")
      .select("*")
      .eq("employee_id", employeeId)
      .order("review_month", { ascending: false });
    if (publishedOnly) {
      query = query.eq("status", "submitted");
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as Review[];
  }
  return getDemoReviews()
    .filter(
      (r) => r.employee_id === employeeId && (!publishedOnly || r.status === "submitted")
    )
    .sort((a, b) => b.review_month.localeCompare(a.review_month));
}

export interface SaveReviewInput {
  draftId?: string;
  employee_id: string;
  manager_id: string;
  review_month: string; // YYYY-MM-01
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  ai_summary?: string | null;
  ai_strengths?: string[] | null;
  ai_improvements?: string[] | null;
  ai_goals?: string[] | null;
  status: ReviewStatus;
}

export async function saveReview(input: SaveReviewInput): Promise<Review> {
  for (const score of [input.output_quality, input.attendance, input.teamwork]) {
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new Error("All dimension scores must be integers between 1 and 5.");
    }
  }
  if (input.status === "submitted" && (!input.comment || input.comment.trim().length < 10)) {
    throw new Error("Review comment must be at least 10 characters before submitting.");
  }

  if (isSupabaseConfigured && supabase) {
    const payload = {
      employee_id: input.employee_id,
      manager_id: input.manager_id,
      review_month: input.review_month,
      output_quality: input.output_quality,
      attendance: input.attendance,
      teamwork: input.teamwork,
      comment: input.comment.trim(),
      ai_summary: input.ai_summary ?? null,
      ai_strengths: input.ai_strengths ?? [],
      ai_improvements: input.ai_improvements ?? [],
      ai_goals: input.ai_goals ?? [],
      status: input.status,
    };

    const query = input.draftId
      ? supabase.from("reviews").update(payload).eq("id", input.draftId).select().single()
      : supabase.from("reviews").insert(payload).select().single();

    const { data, error } = await query;
    if (error) {
      if (error.code === "23505") {
        throw new Error(
          "A submitted review for this employee and month already exists."
        );
      }
      throw new Error(error.message);
    }

    if (input.status === "submitted") {
      await createNotification({
        recipient_id: input.employee_id,
        title: "New Monthly Review Published",
        message: `Your ${input.review_month.slice(0, 7)} performance review is now available.`,
        type: "review_submitted",
      });
    }
    return data as Review;
  }

  // Demo mode persistence
  const existing = getDemoReviews();
  if (input.status === "submitted") {
    const duplicate = existing.some(
      (r) =>
        r.id !== input.draftId &&
        r.status === "submitted" &&
        r.employee_id === input.employee_id &&
        r.review_month.slice(0, 7) === input.review_month.slice(0, 7)
    );
    if (duplicate) {
      throw new Error(
        "A submitted review for this employee and month already exists."
      );
    }
  }

  const overall = Number(
    ((input.output_quality + input.attendance + input.teamwork) / 3).toFixed(2)
  );
  const now = new Date().toISOString();

  if (input.draftId) {
    const updated = existing.map((r) =>
      r.id === input.draftId
        ? {
            ...r,
            ...input,
            comment: input.comment.trim(),
            overall_score: overall,
            updated_at: now,
          }
        : r
    );
    setLocal(DEMO_REVIEWS_KEY, updated);
    if (input.status === "submitted") {
      await createNotification({
        recipient_id: input.employee_id,
        title: "New Monthly Review Published",
        message: `Your ${input.review_month.slice(0, 7)} performance review is now available.`,
        type: "review_submitted",
      });
    }
    return updated.find((r) => r.id === input.draftId)!;
  }

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    employee_id: input.employee_id,
    manager_id: input.manager_id,
    review_month: input.review_month,
    output_quality: input.output_quality,
    attendance: input.attendance,
    teamwork: input.teamwork,
    overall_score: overall,
    comment: input.comment.trim(),
    ai_summary: input.ai_summary ?? null,
    ai_strengths: input.ai_strengths ?? [],
    ai_improvements: input.ai_improvements ?? [],
    ai_goals: input.ai_goals ?? [],
    status: input.status,
    created_at: now,
    updated_at: now,
  };

  setLocal(DEMO_REVIEWS_KEY, [newReview, ...existing]);
  if (input.status === "submitted") {
    await createNotification({
      recipient_id: input.employee_id,
      title: "New Monthly Review Published",
      message: `Your ${input.review_month.slice(0, 7)} performance review is now available.`,
      type: "review_submitted",
    });
  }
  return newReview;
}

export async function createReview(
  input: Omit<SaveReviewInput, "status">
): Promise<Review> {
  return saveReview({ ...input, status: "submitted" });
}

// Development Goals
export async function fetchDevelopmentGoals(
  employeeId?: string
): Promise<DevelopmentGoal[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from("development_goals")
      .select("*")
      .order("created_at", { ascending: false });
    if (employeeId) query = query.eq("employee_id", employeeId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as DevelopmentGoal[];
  }
  const all = getLocal<DevelopmentGoal>(DEMO_GOALS_KEY, DEMO_GOALS);
  return employeeId ? all.filter((g) => g.employee_id === employeeId) : all;
}

export async function createDevelopmentGoal(input: {
  employee_id: string;
  manager_id: string;
  review_id?: string | null;
  title: string;
  description: string;
  dimension: PerformanceDimension;
  target_month: string;
}): Promise<DevelopmentGoal> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("development_goals")
      .insert({ ...input, status: "Not Started" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    await createNotification({
      recipient_id: input.employee_id,
      title: "New Development Goal Assigned",
      message: `Goal: ${input.title}`,
      type: "goal_created",
    });
    return data as DevelopmentGoal;
  }

  const existing = getLocal<DevelopmentGoal>(DEMO_GOALS_KEY, DEMO_GOALS);
  const now = new Date().toISOString();
  const goal: DevelopmentGoal = {
    id: `goal-${Date.now()}`,
    ...input,
    status: "Not Started",
    created_at: now,
    updated_at: now,
  };
  setLocal(DEMO_GOALS_KEY, [goal, ...existing]);
  await createNotification({
    recipient_id: input.employee_id,
    title: "New Development Goal Assigned",
    message: `Goal: ${input.title}`,
    type: "goal_created",
  });
  return goal;
}

export async function updateGoalStatus(
  goalId: string,
  status: GoalStatus
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("development_goals")
      .update({ status })
      .eq("id", goalId);
    if (error) throw new Error(error.message);
    return;
  }
  const existing = getLocal<DevelopmentGoal>(DEMO_GOALS_KEY, DEMO_GOALS);
  const updated = existing.map((g) =>
    g.id === goalId ? { ...g, status, updated_at: new Date().toISOString() } : g
  );
  setLocal(DEMO_GOALS_KEY, updated);
}

// Notifications
export async function fetchNotifications(
  recipientId: string
): Promise<AppNotification[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("recipient_id", recipientId)
      .order("created_at", { ascending: false })
      .limit(15);
    if (error) throw new Error(error.message);
    return (data ?? []) as AppNotification[];
  }
  return getLocal<AppNotification>(DEMO_NOTIFS_KEY, DEMO_NOTIFICATIONS).filter(
    (n) => n.recipient_id === recipientId
  );
}

export async function createNotification(input: {
  recipient_id: string;
  title: string;
  message: string;
  type: AppNotification["type"];
}): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from("notifications").insert({ ...input, is_read: false });
    return;
  }
  const existing = getLocal<AppNotification>(DEMO_NOTIFS_KEY, DEMO_NOTIFICATIONS);
  const notif: AppNotification = {
    id: `notif-${Date.now()}`,
    ...input,
    is_read: false,
    created_at: new Date().toISOString(),
  };
  setLocal(DEMO_NOTIFS_KEY, [notif, ...existing]);
}

export async function markNotificationRead(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    return;
  }
  const existing = getLocal<AppNotification>(DEMO_NOTIFS_KEY, DEMO_NOTIFICATIONS);
  setLocal(
    DEMO_NOTIFS_KEY,
    existing.map((n) => (n.id === id ? { ...n, is_read: true } : n))
  );
}

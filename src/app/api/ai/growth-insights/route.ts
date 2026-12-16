import { NextRequest, NextResponse } from "next/server";
import { AIGrowthInsightsResult, Review } from "@/types";

interface GrowthInsightsRequest {
  employeeName: string;
  reviews: Pick<
    Review,
    "review_month" | "output_quality" | "attendance" | "teamwork" | "overall_score" | "comment"
  >[];
}

function buildFallbackInsights(body: GrowthInsightsRequest): AIGrowthInsightsResult {
  const sorted = [...body.reviews].sort((a, b) =>
    b.review_month.localeCompare(a.review_month)
  );

  if (sorted.length === 0) {
    return {
      overview: "No completed reviews are available yet to generate growth insights.",
      dimensionTrends: [
        { dimension: "Output Quality", trend: "insufficient_data", note: "Awaiting first review." },
        { dimension: "Attendance", trend: "insufficient_data", note: "Awaiting first review." },
        { dimension: "Teamwork", trend: "insufficient_data", note: "Awaiting first review." },
      ],
      consistentStrengths: [],
      attentionAreas: [],
      nextMonthActions: ["Complete your first monthly check-in with your manager."],
      latestVsPrevious: "Insufficient history to compare months.",
      isFallback: true,
    };
  }

  const latest = sorted[0];
  const prev = sorted[1];

  const getTrend = (curr: number, old?: number) => {
    if (old === undefined) return "insufficient_data" as const;
    if (curr > old) return "improving" as const;
    if (curr < old) return "declining" as const;
    return "stable" as const;
  };

  const consistentStrengths: string[] = [];
  if (latest.output_quality >= 4) consistentStrengths.push("High Output Quality");
  if (latest.attendance >= 4) consistentStrengths.push("Reliable Attendance");
  if (latest.teamwork >= 4) consistentStrengths.push("Strong Teamwork");

  const attentionAreas: string[] = [];
  if (latest.output_quality <= 3) attentionAreas.push("Output Quality consistency");
  if (latest.attendance <= 3) attentionAreas.push("Attendance & punctuality");
  if (latest.teamwork <= 3) attentionAreas.push("Cross-team collaboration");

  const latestVsPrevious = prev
    ? `Overall score moved from ${prev.overall_score}/5 (${prev.review_month.slice(0, 7)}) to ${latest.overall_score}/5 (${latest.review_month.slice(0, 7)}).`
    : `Only one review (${latest.review_month.slice(0, 7)}) is on record; multi-month comparison requires at least two reviews.`;

  return {
    overview: `Based on ${sorted.length} recorded monthly review${sorted.length > 1 ? "s" : ""}, your latest overall score is ${latest.overall_score}/5.`,
    dimensionTrends: [
      {
        dimension: "Output Quality",
        trend: getTrend(latest.output_quality, prev?.output_quality),
        note: `Latest score: ${latest.output_quality}/5`,
      },
      {
        dimension: "Attendance",
        trend: getTrend(latest.attendance, prev?.attendance),
        note: `Latest score: ${latest.attendance}/5`,
      },
      {
        dimension: "Teamwork",
        trend: getTrend(latest.teamwork, prev?.teamwork),
        note: `Latest score: ${latest.teamwork}/5`,
      },
    ],
    consistentStrengths:
      consistentStrengths.length > 0
        ? consistentStrengths
        : ["Steady baseline performance across dimensions"],
    attentionAreas:
      attentionAreas.length > 0
        ? attentionAreas
        : ["Maintain current momentum and document key wins"],
    nextMonthActions: [
      "Review manager feedback from your latest cycle and pick one focus habit.",
      "Schedule a mid-month check-in to track progress.",
    ],
    latestVsPrevious,
    isFallback: true,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GrowthInsightsRequest;
    if (!body.employeeName || !Array.isArray(body.reviews)) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    if (body.reviews.length === 0) {
      return NextResponse.json(buildFallbackInsights(body));
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

    if (!apiKey || apiKey === "your-gemini-api-key") {
      return NextResponse.json(buildFallbackInsights(body));
    }

    const compactHistory = body.reviews.slice(0, 6).map((r) => ({
      month: r.review_month.slice(0, 7),
      output_quality: r.output_quality,
      attendance: r.attendance,
      teamwork: r.teamwork,
      overall_score: r.overall_score,
      comment: r.comment,
    }));

    const prompt = `You are Crystal AI, a personal performance growth assistant for Crystal Group.
Analyze ONLY the historical monthly reviews provided below for ${body.employeeName}.
STRICT RULES:
- Use ONLY the provided review scores and comments.
- Do NOT fabricate trends when there is only 1 review (use "insufficient_data" for trends).
- Keep tone motivating, objective, and practical.

Reviews (newest first):
${JSON.stringify(compactHistory, null, 2)}

Return valid JSON matching this exact schema:
{
  "overview": "2-sentence summary of performance trajectory",
  "dimensionTrends": [
    { "dimension": "Output Quality", "trend": "improving|declining|stable|insufficient_data", "note": "short grounded note" },
    { "dimension": "Attendance", "trend": "improving|declining|stable|insufficient_data", "note": "short grounded note" },
    { "dimension": "Teamwork", "trend": "improving|declining|stable|insufficient_data", "note": "short grounded note" }
  ],
  "consistentStrengths": ["strength 1", "strength 2"],
  "attentionAreas": ["area 1"],
  "nextMonthActions": ["practical action 1", "practical action 2"],
  "latestVsPrevious": "1-sentence comparison of latest vs previous review, or note if only 1 review exists"
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json(buildFallbackInsights(body));
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(buildFallbackInsights(body));
    }

    const parsed = JSON.parse(rawText) as AIGrowthInsightsResult;
    return NextResponse.json({ ...parsed, isFallback: false });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate growth insights." },
      { status: 500 }
    );
  }
}

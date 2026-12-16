import { NextRequest, NextResponse } from "next/server";
import { AIManagerFocusResult } from "@/types";

interface TeamReviewSummary {
  employeeName: string;
  department: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  overallScore: number;
  comment: string;
}

function buildFallbackManagerFocus(reviews: TeamReviewSummary[]): AIManagerFocusResult {
  if (reviews.length === 0) {
    return {
      headline: "No submitted team reviews available yet for analysis.",
      lowestDimension: {
        dimension: "Output Quality",
        average: 0,
        recommendation: "Submit monthly reviews to unlock team-wide intelligence.",
      },
      supportNeeded: [],
      strongTeams: [],
      repeatedThemes: [],
      coachingActions: ["Complete the current monthly review cycle."],
      isFallback: true,
    };
  }

  const avgQ = reviews.reduce((s, r) => s + r.outputQuality, 0) / reviews.length;
  const avgA = reviews.reduce((s, r) => s + r.attendance, 0) / reviews.length;
  const avgT = reviews.reduce((s, r) => s + r.teamwork, 0) / reviews.length;

  const dims = [
    { dimension: "Output Quality", average: Number(avgQ.toFixed(2)) },
    { dimension: "Attendance", average: Number(avgA.toFixed(2)) },
    { dimension: "Teamwork", average: Number(avgT.toFixed(2)) },
  ].sort((a, b) => a.average - b.average);

  const lowest = dims[0];
  const supportNeeded = reviews
    .filter((r) => r.overallScore < 3.5)
    .slice(0, 3)
    .map((r) => ({
      employeeName: r.employeeName,
      reason: `Overall score ${r.overallScore}/5 in ${r.reviewMonth.slice(0, 7)}`,
    }));

  const deptMap = new Map<string, number[]>();
  reviews.forEach((r) => {
    const arr = deptMap.get(r.department) ?? [];
    arr.push(r.overallScore);
    deptMap.set(r.department, arr);
  });

  const strongTeams = Array.from(deptMap.entries())
    .filter(([, scores]) => scores.reduce((a, b) => a + b, 0) / scores.length >= 4.2)
    .map(([dept]) => dept);

  return {
    headline: `Analyzed ${reviews.length} submitted reviews. ${lowest.dimension} (${lowest.average}/5) has the most room for team-wide coaching.`,
    lowestDimension: {
      dimension: lowest.dimension,
      average: lowest.average,
      recommendation: `Focus upcoming 1:1s on ${lowest.dimension} habits and clear expectations.`,
    },
    supportNeeded,
    strongTeams: strongTeams.length > 0 ? strongTeams : ["Consistent baseline across departments"],
    repeatedThemes: [
      `Lowest average dimension: ${lowest.dimension} (${lowest.average}/5)`,
      `${supportNeeded.length} review(s) scored below 3.5/5`,
    ],
    coachingActions: [
      `Introduce targeted check-ins around ${lowest.dimension}.`,
      "Pair high-performing teams with peers to share workflow best practices.",
    ],
    isFallback: true,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { reviews } = (await req.json()) as { reviews: TeamReviewSummary[] };
    if (!Array.isArray(reviews)) {
      return NextResponse.json({ error: "Invalid reviews payload." }, { status: 400 });
    }

    if (reviews.length === 0) {
      return NextResponse.json(buildFallbackManagerFocus(reviews));
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

    if (!apiKey || apiKey === "your-gemini-api-key") {
      return NextResponse.json(buildFallbackManagerFocus(reviews));
    }

    const prompt = `You are Crystal AI, an enterprise Manager Action Intelligence engine for Crystal Group.
Analyze ONLY the submitted team reviews below.
STRICT RULES:
- Ground every claim in the provided numbers and comments.
- Do NOT make employment decisions or label employees negatively.
- Do NOT rank employees as inherently better or worse.
- Show evidence behind every recommendation.

Submitted Reviews:
${JSON.stringify(reviews.slice(0, 25), null, 2)}

Return valid JSON matching this exact schema:
{
  "headline": "1-sentence executive summary",
  "lowestDimension": {
    "dimension": "Output Quality | Attendance | Teamwork",
    "average": 3.85,
    "recommendation": "practical coaching recommendation"
  },
  "supportNeeded": [
    { "employeeName": "Name", "reason": "evidence-based reason with score/month" }
  ],
  "strongTeams": ["Department 1"],
  "repeatedThemes": ["theme 1", "theme 2"],
  "coachingActions": ["action 1", "action 2"]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json(buildFallbackManagerFocus(reviews));
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(buildFallbackManagerFocus(reviews));
    }

    const parsed = JSON.parse(rawText) as AIManagerFocusResult;
    return NextResponse.json({ ...parsed, isFallback: false });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate Manager Focus intelligence." },
      { status: 500 }
    );
  }
}

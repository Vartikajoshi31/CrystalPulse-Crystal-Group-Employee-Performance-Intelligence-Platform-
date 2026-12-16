import { NextRequest, NextResponse } from "next/server";
import { AIFeedbackResult } from "@/types";

interface ReviewFeedbackRequest {
  employeeName: string;
  designation: string;
  department: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  notes: string;
}

function buildFallbackFeedback(body: ReviewFeedbackRequest): AIFeedbackResult {
  const avg = ((body.outputQuality + body.attendance + body.teamwork) / 3).toFixed(2);
  const hasNotes = body.notes.trim().length >= 15;

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (body.outputQuality >= 4) strengths.push("Strong output quality and delivery consistency.");
  else if (body.outputQuality <= 2) improvements.push("Improve work accuracy and on-time delivery.");

  if (body.attendance >= 4) strengths.push("Dependable attendance and punctuality.");
  else if (body.attendance <= 2) improvements.push("Strengthen punctuality and attendance reliability.");

  if (body.teamwork >= 4) strengths.push("Effective collaboration and team communication.");
  else if (body.teamwork <= 2) improvements.push("Increase proactive communication with teammates.");

  if (strengths.length === 0) {
    strengths.push("Maintained baseline expectations across core responsibilities.");
  }
  if (improvements.length === 0) {
    improvements.push("Continue documenting key workflows and sharing learnings with the team.");
  }

  return {
    summary: `${body.employeeName} achieved an overall score of ${avg}/5 for ${body.reviewMonth}. ${
      hasNotes ? "Feedback is grounded in manager notes and dimension ratings." : "Limited written notes provided."
    }`,
    strengths,
    improvements,
    goals: [
      "Align with manager on top 2 measurable deliverables for next month.",
      "Maintain consistent communication and timely status updates.",
    ],
    talkingPoints: [
      `Discuss highlights from ${body.reviewMonth} and where support is needed.`,
      "Confirm clarity on next month's priorities and expectations.",
    ],
    employeeFeedback: hasNotes
      ? `Thank you for your efforts in ${body.reviewMonth}. Based on your ratings (Output Quality: ${body.outputQuality}/5, Attendance: ${body.attendance}/5, Teamwork: ${body.teamwork}/5) and manager observations: ${body.notes.trim()} Let's focus on your next-month goals together.`
      : `Your ratings for ${body.reviewMonth} are Output Quality: ${body.outputQuality}/5, Attendance: ${body.attendance}/5, and Teamwork: ${body.teamwork}/5. Additional specific examples were not provided in the notes.`,
    insufficientEvidenceNote: hasNotes
      ? undefined
      : "Manager notes were brief; add specific examples for richer, evidence-based feedback.",
    isFallback: true,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ReviewFeedbackRequest;

    if (
      !body.employeeName ||
      !body.reviewMonth ||
      ![body.outputQuality, body.attendance, body.teamwork].every(
        (n) => Number.isInteger(n) && n >= 1 && n <= 5
      )
    ) {
      return NextResponse.json(
        { error: "Invalid input. Employee name, month, and scores (1-5) are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

    if (!apiKey || apiKey === "your-gemini-api-key") {
      return NextResponse.json(buildFallbackFeedback(body));
    }

    const prompt = `You are Crystal AI, an enterprise performance review assistant for Crystal Group.
Analyze ONLY the following manager-provided scores and rough notes.
STRICT RULES:
- Use ONLY the scores and notes provided below.
- NEVER invent employee achievements, incidents, attendance records, or personal details.
- Do NOT infer sensitive personal characteristics.
- Do NOT change or suggest changing the numerical ratings.
- If the rough notes are too brief or lack concrete examples, explicitly state that in "insufficientEvidenceNote".
- Keep feedback respectful, balanced, constructive, and specific.

Employee: ${body.employeeName} (${body.designation}, ${body.department})
Review Month: ${body.reviewMonth}
Scores (1=Needs Improvement, 2=Below Expectations, 3=Meets Expectations, 4=Exceeds Expectations, 5=Outstanding):
- Output Quality: ${body.outputQuality}/5
- Attendance: ${body.attendance}/5
- Teamwork: ${body.teamwork}/5
Manager Rough Notes: "${body.notes || "No additional notes provided."}"

Return valid JSON matching this exact schema:
{
  "summary": "1-2 sentence professional review summary",
  "strengths": ["bullet 1", "bullet 2"],
  "improvements": ["bullet 1"],
  "goals": ["actionable next-month goal 1", "actionable next-month goal 2"],
  "talkingPoints": ["1:1 discussion point 1", "1:1 discussion point 2"],
  "employeeFeedback": "Constructive, respectful employee-facing paragraph",
  "insufficientEvidenceNote": "Optional string if notes lack detail, otherwise null"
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
      return NextResponse.json(buildFallbackFeedback(body));
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(buildFallbackFeedback(body));
    }

    const parsed = JSON.parse(rawText) as AIFeedbackResult;
    return NextResponse.json({ ...parsed, isFallback: false });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate AI feedback." },
      { status: 500 }
    );
  }
}

import { Router, type IRouter } from "express";
import OpenAI from "openai";
import { SummarizeDrugBody, IdentifyMedicineBody } from "@workspace/api-zod";

const router: IRouter = Router();

function getClient() {
  const apiKey = process.env["OPENAI_API_KEY"];
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is required");
  }
  return new OpenAI({ apiKey });
}

function getAiErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object") {
    const error = err as { status?: number; code?: string };
    if (error.status === 429 || error.code === "credit_balance_exhausted") {
      return "The AI service has no remaining credits. Add API credits to the OpenAI account connected to this app, then try again.";
    }
  }
  return fallback;
}

router.post("/ai/drug-summary", async (req, res): Promise<void> => {
  const parsed = SummarizeDrugBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 800,
      messages: [
        {
          role: "system",
          content:
            "You are a pharmacy assistant. Given a medicine name or question, provide a clear, plain-language summary covering: what it's used for, typical dosage guidance, common side effects, and important warnings/contraindications. Keep it concise (under 250 words), use short paragraphs or bullet points, and always end with a reminder to consult a licensed pharmacist or doctor before use. Do not diagnose or prescribe.",
        },
        { role: "user", content: parsed.data.query },
      ],
    });

    const summary = completion.choices[0]?.message?.content ?? "No summary available.";
    res.json({ summary });
  } catch (err) {
    req.log.error({ err }, "drug summary generation failed");
    res.status(502).json({
      error: getAiErrorMessage(err, "Failed to generate AI summary. Please try again."),
    });
  }
});

router.post("/ai/identify-medicine", async (req, res): Promise<void> => {
  const parsed = IdentifyMedicineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 500,
      messages: [
        {
          role: "system",
          content:
            "You are a pharmacy assistant analyzing an image of a pill, tablet, blister pack, or medicine box. Identify the likely medicine name, imprint/markings, shape, and color if visible, and briefly describe its common use. If you cannot confidently identify it, say so clearly. Always end by advising the user to confirm with a pharmacist before taking any medication, since visual identification is not always reliable.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Identify this medicine from the image." },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${parsed.data.imageBase64}` },
            },
          ],
        },
      ],
    });

    const result = completion.choices[0]?.message?.content ?? "Could not identify the medicine.";
    res.json({ result });
  } catch (err) {
    req.log.error({ err }, "medicine identification failed");
    res.status(502).json({
      error: getAiErrorMessage(err, "Failed to analyze the image. Please try again."),
    });
  }
});

export default router;

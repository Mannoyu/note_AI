import { NextRequest, NextResponse } from "next/server";

const DEEPSEEK_BASE = "https://api.deepseek.com/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { content, images } = await req.json();

    const hasContent = content && content.trim().length > 0;
    const hasImages = images && images.length > 0;

    if (!hasContent && !hasImages) {
      return NextResponse.json({ error: "请提供笔记内容或图片" }, { status: 400 });
    }

    const imageText = hasImages
      ? `\n上传的图片文件：\n${images.map((i: { name: string; ocrText: string }) => `[${i.name}]${i.ocrText ? ` OCR识别：${i.ocrText}` : "（未识别，建议根据文件名推测内容）"}`).join("\n")}`
      : "";

    const userContent = hasContent ? content : "用户上传了图片，请根据图片文件名和OCR结果分析内容";

    const prompt = `你是一名知识管理助手。请分析以下笔记内容，完成两个任务：

1. **总结提炼**：用精炼的语言总结核心要点（4-8段）
2. **知识补充**：基于笔记主题，补充相关的扩展知识、常见误区、或推荐进一步学习的方向

请严格按照以下 JSON 格式返回，不要包含 markdown 代码块标记：
{
  "summary": "总结内容...",
  "supplement": "补充内容..."
}

笔记内容：
${userContent}${imageText}`;

    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "DeepSeek API Key 未配置，请在 .env.local 中设置 DEEPSEEK_API_KEY" }, { status: 500 });
    }

    console.log("[summarize] Calling DeepSeek with key:", apiKey.slice(0, 8) + "***");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    let response: Response;
    try {
      response = await fetch(DEEPSEEK_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: "你是一个专业的知识管理助手，回复必须使用中文。严格遵守 JSON 输出格式。" },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 2048,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error("[summarize] DeepSeek API error:", response.status, errText);
      let userMsg = errText;
      try {
        const errJson = JSON.parse(errText);
        userMsg = errJson.error?.message || errText;
      } catch { }
      return NextResponse.json({ error: `DeepSeek API (${response.status}): ${userMsg}` }, { status: 500 });
    }

    const data = await response.json();
    console.log("[summarize] DeepSeek response received, tokens:", data.usage?.total_tokens);

    const raw = data.choices?.[0]?.message?.content || "";

    // Parse JSON from response (strip possible markdown code fences)
    const jsonStr = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    let parsed: { summary?: string; supplement?: string };
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      console.error("[summarize] Failed to parse JSON from:", raw);
      return NextResponse.json({ error: `AI 返回格式异常，原始响应: ${raw.slice(0, 200)}...` }, { status: 500 });
    }

    return NextResponse.json({
      summary: parsed.summary || "",
      supplement: parsed.supplement || "",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[summarize] Unexpected error:", msg);
    return NextResponse.json({ error: `AI 总结失败: ${msg}` }, { status: 500 });
  }
}

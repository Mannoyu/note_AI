import { NextRequest, NextResponse } from "next/server";

const DEEPSEEK_BASE = "https://api.deepseek.com/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { content, summary } = await req.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "笔记内容不能为空" }, { status: 400 });
    }

    const prompt = `你是一名教育专家。根据以下笔记内容生成 2-3 道课后题目，帮助巩固知识点。

题目类型包含两种（至少各一题）：
- choice: 4选项单选题
- qa: 简答题

每题包含：id（q1/q2/q3）、type、question、options（仅 choice 需要，4个选项数组）、answer（含简要解析）

请严格按照以下 JSON 格式返回，不要包含 markdown 代码块标记：
{
  "quiz": [
    { "id": "q1", "type": "choice", "question": "问题？", "options": ["A选项", "B选项", "C选项", "D选项"], "answer": "正确答案及解析" },
    { "id": "q2", "type": "qa", "question": "问题？", "answer": "参考答案" }
  ]
}

笔记内容：
${content}

${summary ? `参考总结：\n${summary}` : ""}`;

    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "DeepSeek API Key 未配置" }, { status: 500 });
    }

    const response = await fetch(DEEPSEEK_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "你是一个专业的教育出题专家，回复必须使用中文。严格遵守 JSON 输出格式，不要输出 markdown 代码块。" },
          { role: "user", content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API 错误: ${err}` }, { status: response.status });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    const jsonStr = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(jsonStr);

    return NextResponse.json({
      quiz: parsed.quiz || [],
    });
  } catch (err) {
    console.error("Quiz error:", err);
    return NextResponse.json({ error: "AI 出题失败，请稍后重试" }, { status: 500 });
  }
}

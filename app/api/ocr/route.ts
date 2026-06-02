import { NextRequest, NextResponse } from "next/server";

const BAIDU_TOKEN_URL = "https://aip.baidubce.com/oauth/2.0/token";
const BAIDU_OCR_URL = "https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic";

let cachedToken: string | null = null;
let tokenExpiry = 0;

async function getBaiduToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry - 60000) {
    return cachedToken;
  }

  const apiKey = process.env.NEXT_PUBLIC_BAIDU_OCR_API_KEY;
  const secretKey = process.env.NEXT_PUBLIC_BAIDU_OCR_SECRET_KEY;

  if (!apiKey || !secretKey) {
    throw new Error("百度 OCR Key 未配置");
  }

  const url = `${BAIDU_TOKEN_URL}?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`;
  const res = await fetch(url, { method: "POST" });
  const data = await res.json();

  if (data.error) {
    throw new Error(`百度 Token 获取失败: ${data.error_description || data.error}`);
  }

  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in || 2592000) * 1000;
  console.log("[ocr] Baidu token obtained, expires in", data.expires_in, "s");
  return cachedToken!;
}

export async function POST(req: NextRequest) {
  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "请提供图片数据" }, { status: 400 });
    }

    // Strip data:image/...;base64, prefix if present
    const base64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const token = await getBaiduToken();

    const formBody = new URLSearchParams();
    formBody.append("image", base64);
    formBody.append("language_type", "CHN_ENG");
    formBody.append("detect_direction", "true");

    const res = await fetch(`${BAIDU_OCR_URL}?access_token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString(),
    });

    const data = await res.json();

    if (data.error_code) {
      console.error("[ocr] Baidu OCR error:", data);
      return NextResponse.json({ error: `OCR 识别失败: ${data.error_msg || data.error_code}` }, { status: 500 });
    }

    const text = data.words_result?.map((w: { words: string }) => w.words).join("\n") || "";
    console.log("[ocr] Recognized", data.words_result_num, "text lines");

    return NextResponse.json({ text });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[ocr] Error:", msg);
    return NextResponse.json({ error: `OCR 失败: ${msg}` }, { status: 500 });
  }
}

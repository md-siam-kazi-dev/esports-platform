import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: "Image upload is not configured" },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid form data" },
      { status: 400 }
    );
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: "No image provided" },
      { status: 400 }
    );
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { success: false, error: "File must be an image" },
      { status: 400 }
    );
  }

  const imgBBForm = new FormData();
  imgBBForm.append("image", file);

  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imgBBForm,
    });
    const data = await res.json();

    if (!data.success) {
      return NextResponse.json(
        { success: false, error: data.error?.message || "Upload failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      url: data.data.url,
      deleteUrl: data.data.delete_url,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to upload image" },
      { status: 502 }
    );
  }
}

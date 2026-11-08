import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { statusCode: 401, message: "Authorization header missing" },
        { status: 401 }
      );
    }

    const backendUrl = `${API_BASE_URL}/gym-info/reviews/staff/trainers/${id}`;

    const res = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error: any) {
    console.error("Error proxying trainer review detail request:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        message: "Internal server error connecting to backend service",
      },
      { status: 500 }
    );
  }
}

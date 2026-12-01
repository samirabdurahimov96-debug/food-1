import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже зарегистрирован" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await prisma.user.create({
      data: {
        email: parsed.email,
        name: parsed.name,
        phone: parsed.phone || null,
        passwordHash,
        role: "CLIENT",
        bonusPoints: 10000,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        bonusPoints: true,
        createdAt: true,
      },
    });

    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    const isHttps = request.headers.get("x-forwarded-proto") === "https";
    await setSessionCookie(token, isHttps);

    return NextResponse.json(
      {
        user: {
          ...user,
          createdAt: user.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Не удалось зарегистрировать пользователя");
  }
}

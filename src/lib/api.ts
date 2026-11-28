import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { NotFoundError } from "./leads";
import { PlacesError } from "./places";

export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data: T | null;
  readonly error: string | null;
}

export function ok<T>(data: T): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true, data, error: null });
}

export function fail(error: unknown): NextResponse<ApiResponse<never>> {
  if (error instanceof ZodError) {
    return NextResponse.json({ success: false, data: null, error: "Datos inválidos" }, { status: 400 });
  }
  if (error instanceof NotFoundError) {
    return NextResponse.json({ success: false, data: null, error: error.message }, { status: 404 });
  }
  if (error instanceof PlacesError) {
    return NextResponse.json({ success: false, data: null, error: error.message }, { status: 502 });
  }
  console.error("Error inesperado en la API", error);
  return NextResponse.json({ success: false, data: null, error: "Error interno" }, { status: 500 });
}

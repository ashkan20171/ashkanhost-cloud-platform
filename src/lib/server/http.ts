import { NextResponse } from 'next/server';
import type { ApiFailure, ApiSuccess } from './types';

function meta(requestId?: string) {
  return { requestId: requestId ?? crypto.randomUUID(), timestamp: new Date().toISOString() };
}
export function apiOk<T>(data: T, status = 200, requestId?: string, extraHeaders?: HeadersInit) {
  const body: ApiSuccess<T> = { success: true, data, meta: meta(requestId) };
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...(extraHeaders || {}) } });
}
export function apiError(code: string, message: string, status = 400, details?: unknown) {
  const body: ApiFailure = { success: false, error: { code, message, ...(details ? { details } : {}) }, meta: meta() };
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...(extraHeaders || {}) } });
}
export async function readJson(request: Request): Promise<unknown | null> {
  try { return await request.json(); } catch { return null; }
}

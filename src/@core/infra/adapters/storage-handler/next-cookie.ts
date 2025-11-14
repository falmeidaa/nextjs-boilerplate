"use server";

import { cookies } from "next/headers";

export async function setItem(key: string, value: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(key, value);
}

export async function getItem(key: string): Promise<string | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(key);
  return cookie ? cookie.value : null;
}

export async function removeItem(key: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(key);
}

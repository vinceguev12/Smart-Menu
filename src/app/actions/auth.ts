"use server";

export async function verifyPassword(password: string) {
  // Just checks the .env file and returns true or false. No cookies!
  return password === process.env.ADMIN_ACCESS_KEY;
}
import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../app/chatgpt-auth';

export async function getAnnouncementAdmin() {
  const user = await getChatGPTUser();
  if (!user) return null;
  const configuredEmail = (env as unknown as Record<string, string | undefined>).ANNOUNCEMENT_ADMIN_EMAIL;
  if (!configuredEmail || user.email.trim().toLowerCase() !== configuredEmail.trim().toLowerCase()) return null;
  return user;
}

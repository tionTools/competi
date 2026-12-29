import type { CreatorAccess } from '@/types/shared/competition'

// After `#`, because browsers never send that part to a server.
export const accessHash = ({ number, token }: CreatorAccess) => `#${number}.${token}`

export function parseAccessHash(hash: string): CreatorAccess | undefined {
  const [, number, token] = /^#(\d{4})\.([\w-]+)$/.exec(hash) ?? []
  return number && token ? { number, token } : undefined
}

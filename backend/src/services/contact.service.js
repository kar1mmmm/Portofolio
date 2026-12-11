import crypto from 'node:crypto';

function hashIp(ip = '') {
  if (!ip) return null;
  return crypto.createHash('sha256').update(String(ip)).digest('hex');
}

export function createContactService(prismaClient) {
  return {
    async submitContact(payload, clientIp) {
      // Anti-spam honeypot: jika field tersembunyi terisi, jangan simpan ke DB tapi balas sukses palsu
      if (payload.website && payload.website.trim().length > 0) {
        return {
          received: true,
          receivedAt: new Date().toISOString(),
          spamFiltered: true,
        };
      }

      const saved = await prismaClient.contactMessage.create({
        data: {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          subject: payload.subject,
          message: payload.message,
          ipHash: hashIp(clientIp),
        },
        select: {
          id: true,
          createdAt: true,
        },
      });

      return {
        received: true,
        receivedAt: saved.createdAt.toISOString(),
      };
    },
  };
}

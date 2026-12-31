import crypto from 'node:crypto';

function deriveIpHashKey(config = {}) {
  if (typeof config?.IP_HASH_SECRET === 'string' && config.IP_HASH_SECRET.length >= 16) {
    return crypto
      .createHmac('sha256', config.IP_HASH_SECRET)
      .update('contact-ip-hash-v1')
      .digest();
  }
  if (typeof config?.JWT_SECRET === 'string' && config.JWT_SECRET.length >= 32) {
    return crypto
      .createHmac('sha256', config.JWT_SECRET)
      .update('contact-ip-hash-v1')
      .digest();
  }
  return crypto.randomBytes(32);
}

function hashIp(ip = '', hmacKey) {
  if (!ip) return null;
  const normalizedIp = String(ip).trim();
  if (!normalizedIp) return null;
  return crypto.createHmac('sha256', hmacKey).update(normalizedIp).digest('hex');
}

export function createContactService(prismaClient, config = {}) {
  const ipHashKey = deriveIpHashKey(config);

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
          ipHash: hashIp(clientIp, ipHashKey),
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

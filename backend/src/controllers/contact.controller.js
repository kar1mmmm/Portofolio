import { maskEmail } from '../middleware/logger.js';

export function createContactController(contactService) {
  return {
    async submit(req, res) {
      const result = await contactService.submitContact(req.validated.body, req.ip);

      if (process.env.NODE_ENV !== 'test' && !result.spamFiltered) {
        console.log(
          `[CONTACT] Pesan baru diterima dari ${maskEmail(req.validated.body.email)} (subjek: ${req.validated.body.subject})`
        );
      }

      return res.status(201).json({
        success: true,
        data: {
          received: result.received,
          receivedAt: result.receivedAt,
        },
      });
    },
  };
}

import { AppError } from '../utils/errors.js';

export function validate(schemas) {
  return (req, _res, next) => {
    const validated = {};

    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;

      const parsed = schemas[part].safeParse(req[part]);
      if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => ({
          field: issue.path.length > 0 ? issue.path.join('.') : part,
          message: issue.message,
        }));
        return next(
          new AppError(422, 'VALIDATION_ERROR', 'Data yang dikirim tidak valid.', details)
        );
      }
      validated[part] = parsed.data;
    }

    req.validated = validated;
    return next();
  };
}

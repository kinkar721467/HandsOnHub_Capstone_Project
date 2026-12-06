/**
 * Validates req.body, req.query, and/or req.params against Zod schemas.
 * Parsed values replace the corresponding request fields (using defineProperty for Express 5 query).
 */
export function validate(schemas = {}) {
  return (req, _res, next) => {
    req.validated = req.validated || {};

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) return next(parsed.error);
      req.params = parsed.data;
      req.validated.params = parsed.data;
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) return next(parsed.error);
      Object.defineProperty(req, "query", {
        value: parsed.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
      req.validated.query = parsed.data;
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body ?? {});
      if (!parsed.success) return next(parsed.error);
      req.body = parsed.data;
      req.validated.body = parsed.data;
    }

    return next();
  };
}

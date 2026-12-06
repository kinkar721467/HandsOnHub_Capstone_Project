import * as settingsService from "../services/settings.service.js";

export async function getMySettings(req, res, next) {
  try {
    const data = await settingsService.getMySettings(req.user.id, req.sessionId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateMySettings(req, res, next) {
  try {
    const data = await settingsService.updateMySettings(
      req.user.id,
      req.body,
      req.sessionId
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function changeMyPassword(req, res, next) {
  try {
    const data = await settingsService.changeMyPassword(req.user.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function revokeSession(req, res, next) {
  try {
    const data = await settingsService.revokeSession(req.user.id, req.params.sessionId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function revokeOtherSessions(req, res, next) {
  try {
    const data = await settingsService.revokeOtherSessions(
      req.user.id,
      req.sessionId
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

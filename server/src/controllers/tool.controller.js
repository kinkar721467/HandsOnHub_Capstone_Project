import * as toolService from "../services/tool.service.js";

export async function listPublicTools(_req, res, next) {
  try {
    const tools = await toolService.listPublicTools();
    res.json({ success: true, data: tools });
  } catch (err) {
    next(err);
  }
}

export async function getPublicToolBySlug(req, res, next) {
  try {
    const tool = await toolService.getPublicToolBySlug(req.params.slug);
    res.json({ success: true, data: tool });
  } catch (err) {
    next(err);
  }
}

export async function trackToolOpen(req, res, next) {
  try {
    const result = await toolService.trackToolOpen(req.params.slug);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listAdminTools(_req, res, next) {
  try {
    const tools = await toolService.listAdminTools();
    res.json({ success: true, data: tools });
  } catch (err) {
    next(err);
  }
}

export async function createAdminTool(req, res, next) {
  try {
    const tool = await toolService.createAdminTool(req.body, req.user?.id);
    res.status(201).json({ success: true, data: tool });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminTool(req, res, next) {
  try {
    const tool = await toolService.updateAdminTool(req.params.id, req.body, req.user?.id);
    res.json({ success: true, data: tool });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminToolStatus(req, res, next) {
  try {
    const tool = await toolService.updateAdminToolStatus(
      req.params.id,
      req.body.status,
      req.user?.id
    );
    res.json({ success: true, data: tool });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminTool(req, res, next) {
  try {
    const result = await toolService.deleteAdminTool(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

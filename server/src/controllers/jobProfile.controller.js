import * as jobProfileService from "../services/jobProfile.service.js";

export async function listUserJobs(req, res, next) {
  try {
    const result = await jobProfileService.listUserJobs(req.user.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function checkJobMatch(req, res, next) {
  try {
    const result = await jobProfileService.checkJobMatch(
      req.user.id,
      req.params.id,
      req.body?.extraSkills
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function applyToJob(req, res, next) {
  try {
    const result = await jobProfileService.applyToJob(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function toggleSaveJob(req, res, next) {
  try {
    const result = await jobProfileService.toggleSaveJob(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function toggleLearnedSkill(req, res, next) {
  try {
    const result = await jobProfileService.toggleLearnedSkill(
      req.user.id,
      req.body.skill
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listAdminJobs(_req, res, next) {
  try {
    const jobs = await jobProfileService.listAdminJobs();
    res.json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
}

export async function createAdminJob(req, res, next) {
  try {
    const job = await jobProfileService.createAdminJob(req.body, req.user?.id);
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminJob(req, res, next) {
  try {
    const job = await jobProfileService.updateAdminJob(req.params.id, req.body);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminJobStatus(req, res, next) {
  try {
    const job = await jobProfileService.updateAdminJobStatus(
      req.params.id,
      req.body.status
    );
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminJob(req, res, next) {
  try {
    const result = await jobProfileService.deleteAdminJob(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

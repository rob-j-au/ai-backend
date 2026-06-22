/**
 * State transition Maps
 */
export const stateTransitions = {
  none: ['draft', 'published'],
  draft: ['draft', 'published', 'deleted'],
  published: ['deprecated', 'published'],
  deprecated: ['archived'],
  deleted: [],
  archived: [],
};

const stateTransitionsForAccess = {
  none: ['submitted'],
  submitted: ['approved', 'rejected', 'cancelled'],
  approved: ['revoked'],
};

const stateTransitionsForIssues = {
  none: ['draft', 'submitted'],
  draft: ['draft', 'submitted'],
  submitted: ['accepted', 'wont_fix', 'info_required'],
  accepted: ['in_progress', 'info_required', 'resolved'],
  info_required: ['info_provided'],
  info_provided: ['in_progress', 'wont_fix', 'info_required'],
  in_progress: ['resolved', 'wont_fix', 'info_required'],
  resolved: ['closed'],
};

export const tableValidationsMap = {
  dataset: stateTransitions,
  dataset_access: stateTransitionsForAccess,
  model: stateTransitions,
  model_access: stateTransitionsForAccess,
  context: stateTransitions,
  session: stateTransitions,
  issues: stateTransitionsForIssues,
};

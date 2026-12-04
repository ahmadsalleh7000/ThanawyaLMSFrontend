const PREFIX = 'ahmed_lms_offline_workspace_';

const safeParse = (value) => {
  try {
    return JSON.parse(value) || {};
  } catch {
    return {};
  }
};

export const readOfflineWorkspace = (userId) =>
  (() => {
    try {
      return userId ? safeParse(localStorage.getItem(`${PREFIX}${userId}`)) : {};
    } catch {
      return {};
    }
  })();

export const writeOfflineWorkspace = (userId, workspace) => {
  try {
    if (userId) localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(workspace));
  } catch {
    /* Saving to the server remains available. */
  }
};

export const mergeWorkspace = (remote, local) => {
  const merged = { ...(remote || {}) };
  Object.entries(local || {}).forEach(([key, localItem]) => {
    const remoteItem = merged[key];
    if (
      !remoteItem ||
      localItem.pendingSync ||
      Date.parse(localItem.updatedAt || 0) > Date.parse(remoteItem.updatedAt || 0)
    ) {
      merged[key] = localItem;
    }
  });
  return merged;
};

export const toApiWorkspaceDetails = (item) => ({
  ...(item.videoConfirmed ? { video_confirmed: true } : {}),
  ...(item.lastOpenedAt ? { visited: true } : {}),
  note: item.note ?? '',
  is_bookmarked: Boolean(item.isBookmarked ?? item.is_bookmarked),
  playback_seconds: Number(item.playbackSeconds ?? item.playback_seconds ?? 0),
  playback_rate: Number(item.playbackRate ?? item.playback_rate ?? 1),
  ...(item.contentOpened || item.content_opened ? { content_opened: true } : {}),
});

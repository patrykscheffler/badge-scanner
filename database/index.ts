export * from "./schema";
export { db, sqlite, getBadge } from "./db";
export {
  prepareDatabase,
  updateBadges,
  clearBadges,
  getAllBadges,
  getBadgeByHash,
  updateBadge,
  deleteBadge,
  getUserByHash,
  createUser,
  getAllScripts,
  getScriptsByType,
  createScript,
  addLog,
  getRecentLogs,
  getSetting,
  saveSetting,
  deleteSetting,
  deleteUser,
  deleteScript,
} from "./queries";

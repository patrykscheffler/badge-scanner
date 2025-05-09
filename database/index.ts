export * from "./schema";
export { db, sqlite, getUser } from "./db";
export {
  prepareDatabase,
  updateUsers,
  clearUsers,
  getAllUsers,
  getUserByHash,
  updateUser,
  deleteUser,
  getAllScripts,
  getScriptsByType,
  createScript,
  addLog,
  getRecentLogs,
  getSetting,
  saveSetting,
  deleteSetting,
  deleteScript,
} from "./queries";

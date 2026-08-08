/**
 * Robust IndexedDB Client Database for storing user accounts, project documents,
 * processed clean files, and activity history persistently per user account.
 */

const DB_NAME = 'AuraMarkDB';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_USERS = 'users';

let dbInstance = null;

function openDatabase() {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const projectStore = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        projectStore.createIndex('userId', 'userId', { unique: false });
        projectStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_USERS)) {
        const userStore = db.createObjectStore(STORE_USERS, { keyPath: 'id' });
        userStore.createIndex('email', 'email', { unique: true });
      }
    };

    request.onsuccess = (e) => {
      dbInstance = e.target.result;
      resolve(dbInstance);
    };

    request.onerror = (e) => {
      console.error('IndexedDB open error:', e);
      reject(e);
    };
  });
}

/**
 * Save or update a project/work item in the database
 */
export async function saveProjectToDB(project) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      const store = tx.objectStore(STORE_PROJECTS);
      const item = {
        id: project.id || 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        userId: project.userId || 'guest',
        title: project.title || 'Untitled_Document',
        type: project.type || 'image',
        pagesCount: project.pagesCount || 1,
        watermarksRemoved: project.watermarksRemoved || 1,
        thumbnailUrl: project.thumbnailUrl || null,
        cleanDataUrl: project.cleanDataUrl || null,
        originalDataUrl: project.originalDataUrl || null,
        createdAt: project.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const req = store.put(item);
      req.onsuccess = () => resolve(item);
      req.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error('saveProjectToDB error:', err);
    // Fallback to localStorage per user
    const storeKey = `auramark_projects_${project.userId || 'guest'}`;
    const saved = JSON.parse(localStorage.getItem(storeKey) || '[]');
    saved.unshift(project);
    localStorage.setItem(storeKey, JSON.stringify(saved.slice(0, 30)));
    return project;
  }
}

/**
 * Fetch strictly the projects for a specific user ID
 */
export async function getProjectsFromDB(userId = null) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.getAll();

      req.onsuccess = () => {
        let results = req.result || [];
        if (userId && userId !== 'all') {
          // Strictly return only this user's projects!
          results = results.filter((p) => p.userId === userId);
        } else if (!userId) {
          results = results.filter((p) => p.userId === 'guest');
        }
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        resolve(results);
      };
      req.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error('getProjectsFromDB error:', err);
    const storeKey = `auramark_projects_${userId || 'guest'}`;
    return JSON.parse(localStorage.getItem(storeKey) || '[]');
  }
}

/**
 * Delete a project by ID
 */
export async function deleteProjectFromDB(id) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error('deleteProjectFromDB error:', err);
    return false;
  }
}

/**
 * Clear all projects for a specific user
 */
export async function clearAllProjectsFromDB(userId = null) {
  try {
    const db = await openDatabase();
    const all = await getProjectsFromDB(userId);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      const store = tx.objectStore(STORE_PROJECTS);
      all.forEach((item) => store.delete(item.id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error('clearAllProjectsFromDB error:', err);
    return false;
  }
}

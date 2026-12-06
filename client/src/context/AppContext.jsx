import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';

const AppContext = createContext(null);

function readStoredList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem('kolab_token');
      const saved = localStorage.getItem('kolab_user');
      const parsed = saved ? JSON.parse(saved) : null;
      // Enforce admin-only sessions with a valid stored token
      if (!token || !parsed || parsed.role !== 'admin') {
        localStorage.removeItem('kolab_token');
        localStorage.removeItem('kolab_user');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [selectedProject, setSelectedProjectState] = useState(null);
  const [savedIds, setSavedIds] = useState(() => readStoredList('kolab_saved_projects'));
  const [recentIds, setRecentIds] = useState(() => readStoredList('kolab_recent_projects'));
  const [toast, setToast] = useState(null);

  const isAdmin = Boolean(user && user.role === 'admin');

  useEffect(() => {
    try {
      localStorage.setItem('kolab_saved_projects', JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('kolab_recent_projects', JSON.stringify(recentIds));
    } catch {
      // ignore storage quota errors
    }
  }, [recentIds]);

  useEffect(() => {
    const token = localStorage.getItem('kolab_token');
    if (!token) return;

    let active = true;
    api
      .me()
      .then((res) => {
        if (!active) return;
        if (res.user?.role === 'admin') {
          setUser(res.user);
          localStorage.setItem('kolab_user', JSON.stringify(res.user));
        } else {
          setUser(null);
          localStorage.removeItem('kolab_token');
          localStorage.removeItem('kolab_user');
        }
      })
      .catch((err) => {
        if (!active) return;
        // Clear session whenever the backend explicitly rejects the token (401/403)
        if (err?.status === 401 || err?.status === 403) {
          setUser(null);
          localStorage.removeItem('kolab_token');
          localStorage.removeItem('kolab_user');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3400);
  };

  const setSelectedProject = (project) => {
    setSelectedProjectState(project);
    if (project?._id) {
      setRecentIds((prev) => [project._id, ...prev.filter((id) => id !== project._id)].slice(0, 8));
    }
  };

  const isProjectSaved = (projectId) => savedIds.includes(projectId);

  const toggleSaveProject = (project) => {
    if (!project?._id) return;
    setSavedIds((prev) => {
      const exists = prev.includes(project._id);
      if (exists) {
        showToast(`Removed "${project.title}" from your shortlist`, 'info');
        return prev.filter((id) => id !== project._id);
      }
      showToast(`Saved "${project.title}" to your shortlist`);
      return [project._id, ...prev];
    });
  };

  const loginUser = (userData, token) => {
    if (userData?.role !== 'admin') {
      showToast('Access restricted to administrators only.', 'error');
      return false;
    }
    setUser(userData);
    localStorage.setItem('kolab_token', token);
    localStorage.setItem('kolab_user', JSON.stringify(userData));
    showToast(`Welcome back, ${userData.name.split(' ')[0]}!`);
    return true;
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('kolab_token');
    localStorage.removeItem('kolab_user');
    showToast('Admin session ended', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isAdmin,
        loginUser,
        logoutUser,
        selectedProject,
        setSelectedProject,
        savedIds,
        recentIds,
        isProjectSaved,
        toggleSaveProject,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

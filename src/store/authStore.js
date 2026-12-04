import { create } from 'zustand';

const readStored = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('auth-storage'));
    if (stored?.token) return stored;
  } catch {
    /* corrupted storage */
  }
  return { user: null, token: null, isAuthenticated: false };
};

const persist = (state) => localStorage.setItem('auth-storage', JSON.stringify({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }));

const useAuthStore = create((set) => ({
  ...readStored(),

  login: (userData) => {
    const newState = {
      user: {
        _id: userData._id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        address: userData.address,
        createdAt: userData.createdAt,
      },
      token: userData.token,
      isAuthenticated: true,
    };
    persist(newState);
    set(newState);
  },

  logout: () => {
    localStorage.removeItem('auth-storage');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (userData) =>
    set((state) => {
      const newState = { ...state, user: { ...state.user, ...userData } };
      persist(newState);
      return newState;
    }),
}));

export default useAuthStore;

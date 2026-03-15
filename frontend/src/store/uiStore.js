import { create } from 'zustand';

const useUIStore = create((set) => ({
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  
  // Potential for breadcrumbs, page titles, etc.
  pageTitle: 'Dashboard',
  setPageTitle: (title) => set({ pageTitle: title }),
}));

export default useUIStore;

import { create } from 'zustand'

export const useAppStore = create((set) => ({
  activeProjectId: null,
  activeTab: 'quotation',
  sidebarOpen: true,
  
  // 1. Add the state for company settings
  companySettings: null,

  setActiveProjectId: (id) =>
    set({
      activeProjectId: id,
    }),

  setActiveTab: (tab) =>
    set({
      activeTab: tab,
    }),

  toggleSidebar: () =>
    set((state) => ({
      sidebarOpen: !state.sidebarOpen,
    })),

  // 2. Add the function that was missing!
  setCompanySettings: (settings) => 
    set({ 
      companySettings: settings 
    }),
}))
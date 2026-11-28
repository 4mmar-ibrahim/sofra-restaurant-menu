import { create } from "zustand";

export interface AdminUiStoreState {
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  activeDrawer: string | null;
  activeModal: string | null;
  adminSearch: string;

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleMobileSidebar: () => void;
  setMobileSidebarOpen: (isOpen: boolean) => void;
  openDrawer: (drawerId: string) => void;
  closeDrawer: () => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  setAdminSearch: (query: string) => void;
}

export const useAdminUiStore = create<AdminUiStoreState>((set) => ({
  isSidebarCollapsed: false,
  isMobileSidebarOpen: false,
  activeDrawer: null,
  activeModal: null,
  adminSearch: "",

  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),

  toggleMobileSidebar: () =>
    set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen })),

  setMobileSidebarOpen: (isMobileSidebarOpen) => set({ isMobileSidebarOpen }),

  openDrawer: (activeDrawer) => set({ activeDrawer }),
  closeDrawer: () => set({ activeDrawer: null }),

  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: null }),

  setAdminSearch: (adminSearch) => set({ adminSearch }),
}));

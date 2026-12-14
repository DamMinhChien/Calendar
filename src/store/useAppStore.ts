import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light' | 'system'

interface AppState {
  theme: Theme
  setTheme: (theme: Theme) => void

  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void

  isSearchOpen: boolean
  setSearchOpen: (open: boolean) => void
  toggleSearch: () => void

  isContactOpen: boolean
  setContactOpen: (open: boolean) => void

  isFallingEffectActive: boolean
  toggleFallingEffect: () => void

  expandedSidebarGroups: Record<string, boolean>
  toggleSidebarGroup: (groupId: string) => void
}

function applyThemeToDocument(theme: Theme) {
  if (typeof document === 'undefined') return
  let effective = theme
  if (theme === 'system') {
    effective = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  document.documentElement.classList.remove('light', 'dark')
  document.documentElement.classList.add(effective)
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => {
        set({ theme })
        applyThemeToDocument(theme)
      },

      isSidebarOpen: true,
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),

      isSearchOpen: false,
      setSearchOpen: (open) => set({ isSearchOpen: open }),
      toggleSearch: () =>
        set((state) => ({ isSearchOpen: !state.isSearchOpen })),

      isContactOpen: false,
      setContactOpen: (open) => set({ isContactOpen: open }),

      isFallingEffectActive: false,
      toggleFallingEffect: () =>
        set((state) => ({
          isFallingEffectActive: !state.isFallingEffectActive,
        })),

      expandedSidebarGroups: {},
      toggleSidebarGroup: (groupId) =>
        set((state) => ({
          expandedSidebarGroups: {
            ...state.expandedSidebarGroups,
            [groupId]: !state.expandedSidebarGroups[groupId],
          },
        })),
    }),
    {
      name: 'calendar-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeToDocument(state.theme)
        }
      },
    },
  ),
)

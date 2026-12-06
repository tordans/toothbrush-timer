import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { newId, nowIso } from '@/lib/id'
import { brushingsFor } from './queries'
import {
  emptyFamilyState,
  parseFamilyState,
  type Animal,
  type FamilyState,
  type Settings,
  type Slot,
  type Toothbrush,
} from './schema'

export type SyncStatus =
  | 'local'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'unauthorized'
  | 'incompatible'

type FamilyStore = {
  family: FamilyState
  activeKidId: string | null
  /** Family key from the link; null means this device only stores locally. */
  familyKey: string | null
  /** Server version the local state was last reconciled with. */
  serverVersion: number
  /** Local changes not yet confirmed by the server. */
  dirty: boolean
  syncStatus: SyncStatus
  lastSyncedAt: string | null
  actions: {
    addKid: (name: string, animal: Animal, toothbrush: Toothbrush, floss?: boolean) => string
    updateKid: (
      id: string,
      patch: { name?: string; animal?: Animal; toothbrush?: Toothbrush; floss?: boolean },
    ) => void
    deleteKid: (id: string) => void
    setActiveKid: (id: string) => void
    recordBrushing: (input: { kidId: string; date: string; slot: Slot; seconds: number }) => void
    setBrushed: (kidId: string, date: string, slot: Slot, brushed: boolean) => void
    /** Marks the latest evening brushing of `date` as followed by dental floss. */
    recordFlossing: (kidId: string, date: string) => void
    updateSettings: (patch: Partial<Omit<Settings, 'updatedAt'>>) => void
    /**
     * Uncovers fields of the week's photo for one child. The first call of a week also fixes
     * which photo the week shows. Does nothing if the week already has another photo.
     */
    revealCells: (week: string, photoId: string, kidId: string, cells: number[]) => void
    /** Keeps a photo for an occasion's week, or (null) puts it back into the normal order. */
    setPhotoOccasion: (photoId: string, occasion: string | null) => void
    /**
     * Pins a photo to the week that starts on Monday `week`, or (null) puts it back into the
     * normal order. Another unused photo pinned to the same week goes back to the normal order.
     */
    setPhotoWeek: (photoId: string, week: string | null) => void
    connect: (familyKey: string) => void
    disconnect: () => void
    /** Used by the sync engine only. */
    reconcile: (family: FamilyState, serverVersion: number, stillDirty: boolean) => void
    setSyncStatus: (status: SyncStatus) => void
  }
}

const useFamilyStore = create<FamilyStore>()(
  persist(
    (set, get) => {
      const change = (recipe: (family: FamilyState) => FamilyState) =>
        set((s) => ({ family: recipe(s.family), dirty: true }))

      return {
        family: emptyFamilyState(),
        activeKidId: null,
        familyKey: null,
        serverVersion: 0,
        dirty: false,
        syncStatus: 'local',
        lastSyncedAt: null,
        actions: {
          addKid: (name, animal, toothbrush, floss) => {
            const id = newId()
            const now = nowIso()
            change((f) => ({
              ...f,
              kids: {
                ...f.kids,
                [id]: { id, name, animal, toothbrush, floss, createdAt: now, updatedAt: now },
              },
            }))
            set({ activeKidId: id })
            return id
          },
          updateKid: (id, patch) =>
            change((f) => {
              const kid = f.kids[id]
              if (!kid) return f
              return { ...f, kids: { ...f.kids, [id]: { ...kid, ...patch, updatedAt: nowIso() } } }
            }),
          deleteKid: (id) => {
            change((f) => {
              const kid = f.kids[id]
              if (!kid) return f
              return {
                ...f,
                kids: { ...f.kids, [id]: { ...kid, deleted: true, updatedAt: nowIso() } },
              }
            })
            if (get().activeKidId === id) set({ activeKidId: null })
          },
          setActiveKid: (id) => set({ activeKidId: id }),
          recordBrushing: ({ kidId, date, slot, seconds }) => {
            const id = newId()
            const now = nowIso()
            change((f) => ({
              ...f,
              brushings: {
                ...f.brushings,
                [id]: { id, kidId, date, slot, seconds, at: now, source: 'timer', updatedAt: now },
              },
            }))
          },
          setBrushed: (kidId, date, slot, brushed) =>
            change((f) => {
              const existing = brushingsFor(f, kidId, date, slot)
              const now = nowIso()
              if (brushed) {
                if (existing.length > 0) return f
                const id = newId()
                return {
                  ...f,
                  brushings: {
                    ...f.brushings,
                    [id]: {
                      id,
                      kidId,
                      date,
                      slot,
                      seconds: 0,
                      at: now,
                      source: 'manual',
                      updatedAt: now,
                    },
                  },
                }
              }
              const brushings = { ...f.brushings }
              for (const b of existing) brushings[b.id] = { ...b, deleted: true, updatedAt: now }
              return { ...f, brushings }
            }),
          recordFlossing: (kidId, date) =>
            change((f) => {
              const latest = brushingsFor(f, kidId, date, 'evening').sort((a, b) =>
                a.at < b.at ? 1 : -1,
              )[0]
              if (!latest) return f
              return {
                ...f,
                brushings: {
                  ...f.brushings,
                  [latest.id]: { ...latest, flossed: true, updatedAt: nowIso() },
                },
              }
            }),
          revealCells: (week, photoId, kidId, cells) =>
            change((f) => {
              const current = f.weekPhotos[week]
              if (current && current.photoId !== photoId) return f
              const now = nowIso()
              const revealed = { ...current?.cells }
              for (const cell of cells) revealed[String(cell)] ??= { kidId, at: now }
              return {
                ...f,
                weekPhotos: {
                  ...f.weekPhotos,
                  [week]: { photoId, cells: revealed, updatedAt: now },
                },
              }
            }),
          setPhotoOccasion: (photoId, occasion) =>
            change((f) => ({
              ...f,
              photoOccasions: { ...f.photoOccasions, [photoId]: { occasion, updatedAt: nowIso() } },
            })),
          setPhotoWeek: (photoId, week) =>
            change((f) => {
              const now = nowIso()
              const photoOccasions = { ...f.photoOccasions }
              if (week) {
                const shown = new Set(Object.values(f.weekPhotos).map((w) => w.photoId))
                for (const [id, plan] of Object.entries(f.photoOccasions)) {
                  if (id === photoId || plan.week !== week || shown.has(id)) continue
                  photoOccasions[id] = { occasion: plan.occasion, updatedAt: now }
                }
              }
              photoOccasions[photoId] = { occasion: null, week: week ?? undefined, updatedAt: now }
              return { ...f, photoOccasions }
            }),
          updateSettings: (patch) =>
            change((f) => ({ ...f, settings: { ...f.settings, ...patch, updatedAt: nowIso() } })),
          connect: (familyKey) =>
            // dirty: the local data is pushed (merged) on the first sync with the server
            set({ familyKey, serverVersion: 0, dirty: true, syncStatus: 'syncing' }),
          // Signing out removes the family from this device; it stays on the server.
          disconnect: () =>
            set({
              familyKey: null,
              family: emptyFamilyState(),
              activeKidId: null,
              serverVersion: 0,
              dirty: false,
              syncStatus: 'local',
              lastSyncedAt: null,
            }),
          reconcile: (family, serverVersion, stillDirty) =>
            set({
              family,
              serverVersion,
              dirty: stillDirty,
              syncStatus: 'synced',
              lastSyncedAt: nowIso(),
            }),
          setSyncStatus: (syncStatus) => set({ syncStatus }),
        },
      }
    },
    {
      // Storage key from the first version; kept so existing phones keep their data.
      name: 'brushing-sparks',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        family: s.family,
        activeKidId: s.activeKidId,
        familyKey: s.familyKey,
        serverVersion: s.serverVersion,
        dirty: s.dirty,
        lastSyncedAt: s.lastSyncedAt,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<FamilyStore>
        return {
          ...current,
          ...p,
          family: parseFamilyState(p.family) ?? current.family,
          syncStatus: p.familyKey ? 'syncing' : 'local',
        }
      },
    },
  ),
)

export const familyStore = useFamilyStore

export const useFamily = () => useFamilyStore((s) => s.family)
export const useActiveKidId = () => useFamilyStore((s) => s.activeKidId)
export const useFamilyKey = () => useFamilyStore((s) => s.familyKey)
export const useSyncStatus = () => useFamilyStore((s) => s.syncStatus)
export const useLastSyncedAt = () => useFamilyStore((s) => s.lastSyncedAt)
export const useFamilyActions = () => useFamilyStore((s) => s.actions)

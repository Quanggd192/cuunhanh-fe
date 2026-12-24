import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SavedState {
  ids: string[];
  toggle: (id: string) => void;
}

/** Dịch vụ đã lưu, chỉ nằm trên máy của người dùng. */
export const useSaved = create<SavedState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set(({ ids }) => ({ ids: ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids] })),
    }),
    { name: "cn-saved", skipHydration: true },
  ),
);

import { create } from 'zustand'

export interface Toast { id: number; text: string; tone: 'info' | 'ok' | 'warn' | 'live'; color?: string }

interface ToastState {
  toasts: Toast[]
  push: (text: string, tone?: Toast['tone'], color?: string) => void
  drop: (id: number) => void
}

let n = 0
export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (text, tone = 'info', color) => {
    const id = ++n
    set((s) => ({ toasts: [...s.toasts, { id, text, tone, color }].slice(-3) }))
    setTimeout(() => get().drop(id), 4600)
  },
  drop: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = (text: string, tone?: Toast['tone'], color?: string) => useToast.getState().push(text, tone, color)

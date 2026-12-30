import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { ReactElement } from 'react';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string | ReactElement;
  type?: ToastType;
}

interface ToastStore {
  toasts: Toast[];
  addToast: (message: Toast['message'], type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const TOAST_DURATION = 3000;

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  addToast: (message, type = 'info') => {
    const id = nanoid();
    const newToast: Toast = { id, message, type };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    setTimeout(() => {
      get().removeToast(id);
    }, TOAST_DURATION);
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));

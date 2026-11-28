import { create } from "zustand";

export interface ConfirmationOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

export interface ConfirmationStoreState {
  isOpen: boolean;
  options: ConfirmationOptions | null;
  isLoading: boolean;

  confirmAction: (options: ConfirmationOptions) => void;
  closeConfirmation: () => void;
  executeConfirm: () => Promise<void>;
}

export const useConfirmationStore = create<ConfirmationStoreState>((set, get) => ({
  isOpen: false,
  options: null,
  isLoading: false,

  confirmAction: (options) => {
    set({
      isOpen: true,
      options,
      isLoading: false,
    });
  },

  closeConfirmation: () => {
    const { options } = get();
    if (options?.onCancel) {
      options.onCancel();
    }
    set({ isOpen: false, options: null, isLoading: false });
  },

  executeConfirm: async () => {
    const { options } = get();
    if (!options) return;

    try {
      set({ isLoading: true });
      await options.onConfirm();
      set({ isOpen: false, options: null, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
}));

/**
 * Shorthand helper function for triggering confirmation dialogs from anywhere.
 */
export function confirmAction(options: ConfirmationOptions) {
  useConfirmationStore.getState().confirmAction(options);
}

"use client";

import { create } from "zustand";
import type { AuditInput, AuditResult } from "@/types/audit";

interface AuditStore {
  lastInput?: AuditInput;
  lastResult?: AuditResult;
  setLastInput: (input: AuditInput) => void;
  setLastResult: (result: AuditResult) => void;
}

export const useAuditStore = create<AuditStore>((set) => ({
  setLastInput: (lastInput) => set({ lastInput }),
  setLastResult: (lastResult) => set({ lastResult })
}));

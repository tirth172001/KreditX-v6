import React, { ReactNode, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  height?: "auto" | "full";
  className?: string;
}

export function Modal({ open, onClose, title, children, height = "auto", className }: ModalProps) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={cn(
              "relative w-full max-w-mobile bg-white rounded-t-2xl shadow-2xl",
              height === "full" ? "h-full rounded-none" : "max-h-[90vh]",
              className
            )}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
          >
            <div className="w-10 h-1 bg-stone-200 rounded-full mx-auto mt-3 mb-1" />
            {title && (
              <div className="px-5 py-4 border-b border-stone-100">
                <h3 className="font-semibold text-[15px] text-stone-900">{title}</h3>
              </div>
            )}
            <div className="overflow-y-auto no-scrollbar" style={{ maxHeight: height === "full" ? "100%" : "80vh" }}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

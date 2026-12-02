"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-line !bg-white !text-navy !shadow-float !font-sans",
          description: "!text-muted-ink",
          success: "[&_[data-icon]]:!text-mint-ink",
          error: "[&_[data-icon]]:!text-clay",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };

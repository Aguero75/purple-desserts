"use client";

import { useEffect, useState } from "react";
import { getConfirmationStatus, verifyConfirmation } from "@/actions/confirmation";
import { useCart } from "./CartProvider";

export function ConfirmationPoller({ paystackRef }: { paystackRef: string }) {
  const { clear } = useCart();
  const [confirming, setConfirming] = useState(true);

  useEffect(() => {
    let stopped = false;
    let polls = 0;
    const timer = window.setInterval(async () => {
      polls += 1;
      const status = await getConfirmationStatus(paystackRef);
      if (status?.status === "PAID") {
        stopped = true;
        clear();
        window.clearInterval(timer);
        setConfirming(false);
        window.location.reload();
      } else if (polls >= 8) {
        stopped = true;
        await verifyConfirmation(paystackRef);
        window.clearInterval(timer);
        setConfirming(false);
        window.location.reload();
      }
    }, 2000);
    return () => {
      if (!stopped) window.clearInterval(timer);
    };
  }, [paystackRef, clear]);

  return <p>{confirming ? "We're confirming your payment..." : "Payment status updated."}</p>;
}

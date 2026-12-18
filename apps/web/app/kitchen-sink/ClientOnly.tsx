"use client";
import dynamic from "next/dynamic";

// The sink is demo data pinned to the clock ("now" is 5:20 pm today), so it renders in the browser only.
export const KitchenSinkClient = dynamic(() => import("./KitchenSink").then((m) => m.KitchenSink), { ssr: false });

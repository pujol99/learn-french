"use client";

import dynamic from "next/dynamic";

// Progress lives in localStorage, so the trainer renders on the client only.
const VocabTrainer = dynamic(() => import("@/components/VocabTrainer"), { ssr: false });

export default function Home() {
  return <VocabTrainer />;
}

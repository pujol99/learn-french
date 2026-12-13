"use client";

import dynamic from "next/dynamic";

// Progress lives in localStorage, so the app renders on the client only.
const App = dynamic(() => import("@/components/App"), { ssr: false });

export default function Home() {
  return <App />;
}

import { Suspense } from "react";
import TokenReader from "./reader";

export const metadata = { title: "Your balance" };

function Fallback() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <span className="text-sm text-stone-500">Loading…</span>
    </div>
  );
}

export default function CustomerCardPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      <TokenReader params={params} />
    </Suspense>
  );
}

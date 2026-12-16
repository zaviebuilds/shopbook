import { Suspense } from "react";
import IdReader from "./reader";

export const metadata = { title: "Customer" };

function Fallback() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <span className="text-sm text-stone-500">Loading…</span>
    </div>
  );
}

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      <IdReader params={params} />
    </Suspense>
  );
}

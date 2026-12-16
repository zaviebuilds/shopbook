"use client";

import { use } from "react";
import CustomerCardClient from "./client";

export default function TokenReader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  return <CustomerCardClient token={token} />;
}

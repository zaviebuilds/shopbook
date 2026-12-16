"use client";

import { use } from "react";
import CustomerDetailClient from "./client";

export default function IdReader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <CustomerDetailClient id={Number(id)} />;
}

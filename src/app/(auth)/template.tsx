"use client";

import React from "react";

export default function AuthTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="animate-page-enter w-full">{children}</div>;
}

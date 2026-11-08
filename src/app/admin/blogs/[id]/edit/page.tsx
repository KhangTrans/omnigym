"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlogEditForm } from "@/components/admin/blogs";

export default function AdminBlogEditPage() {
  const params = useParams();
  const rawId = (params?.id as string) || "";
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : "";

  return <BlogEditForm id={id} />;
}

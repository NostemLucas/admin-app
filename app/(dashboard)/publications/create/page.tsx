"use client";

import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
import { PublicationForm } from "@/components/publication-form";

export default function PublicationCreatePage() {
  return (
    <CreateView>
      <CreateViewHeader />
      <PublicationForm action="create" />
    </CreateView>
  );
}

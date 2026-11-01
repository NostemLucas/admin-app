"use client";

import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { PublicationForm } from "@/components/publication-form";

export default function PublicationEditPage() {
  return (
    <EditView>
      <EditViewHeader />
      <PublicationForm action="edit" />
    </EditView>
  );
}

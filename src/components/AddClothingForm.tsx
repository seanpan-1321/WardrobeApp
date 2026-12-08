"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { ClothingItem } from "@/lib/mock-items";
import { createClient } from "@/lib/supabase/client";
import {
  CATEGORIES,
  COLORS,
  MATERIALS,
  OCCASIONS,
  SEASONS,
  STYLES,
  typesFor,
} from "@/lib/taxonomy";

// Category and Clothing Type are rendered separately (Type depends on Category),
// so they are not in this generic list.
const selectFields: { name: string; label: string; options: readonly string[] }[] = [
  { name: "color", label: "Color", options: COLORS },
  { name: "season", label: "Season", options: SEASONS },
  { name: "style", label: "Style", options: STYLES },
  { name: "occasion", label: "Occasion", options: OCCASIONS },
  { name: "material", label: "Material", options: MATERIALS },
];

const emptyFormData = {
  name: "",
  category: "",
  clothingType: "",
  color: "",
  season: "",
  style: "",
  occasion: "",
  material: "",
  favorite: false,
};

export function AddClothingForm({
  onAdd,
  initialItem,
}: {
  onAdd: (item: ClothingItem) => void;
  initialItem?: ClothingItem;
}) {
  const [formData, setFormData] = useState(
    initialItem
      ? {
          name: initialItem.name,
          category: initialItem.category,
          clothingType: initialItem.clothingType,
          color: initialItem.color,
          season: initialItem.season,
          style: initialItem.style,
          occasion: initialItem.occasion,
          material: initialItem.material,
          favorite: initialItem.favorite,
        }
      : emptyFormData,
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialItem?.photoUrl ?? null,
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Changing the category clears the clothing type, because the old type
  // may not exist in the new category (e.g. "Jeans" doesn't belong under Tops).
  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const category = event.target.value;
    setFormData((prev) => ({ ...prev, category, clothingType: "" }));
  }

  // Clothing types for the chosen category. If an older item has a type that is no
  // longer in the list (e.g. "Dress"), keep it as an option so editing doesn't erase it.
  const typeOptions = typesFor(formData.category);
  const clothingTypeOptions =
    formData.clothingType && !typeOptions.includes(formData.clothingType)
      ? [formData.clothingType, ...typeOptions]
      : typeOptions;

  // Same idea for categories that were saved before this list existed.
  const categoryOptions: readonly string[] =
    formData.category && !(CATEGORIES as readonly string[]).includes(formData.category)
      ? [formData.category, ...CATEGORIES]
      : CATEGORIES;

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (previewUrl && !initialItem?.photoUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setUploadError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUploadError(null);

    const itemId = initialItem?.id ?? crypto.randomUUID();
    let photoUrl = initialItem?.photoUrl;

    if (photoFile) {
      setUploading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const ext = photoFile.name.split(".").pop();
      const path = `${user!.id}/${itemId}.${ext}`;
      const { error } = await supabase.storage
        .from("clothing-photos")
        .upload(path, photoFile, { upsert: true });

      if (error) {
        setUploadError("Photo upload failed. Item saved without photo.");
        console.error("Upload error:", error);
      } else {
        const { data } = supabase.storage
          .from("clothing-photos")
          .getPublicUrl(path);
        photoUrl = data.publicUrl;
      }
      setUploading(false);
    }

    onAdd({ id: itemId, ...formData, photoUrl });

    if (!initialItem) {
      setFormData(emptyFormData);
      setPhotoFile(null);
      setPreviewUrl(null);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border border-warm-border bg-surface p-5"
    >
      <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
        {initialItem ? `Edit "${initialItem.name}"` : "Add clothing item"}
      </h2>

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        Name <span className="text-red-500">*</span>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder="e.g. Black Linen Shirt"
          className="rounded-lg border border-warm-border bg-surface px-3 py-2 text-sm font-normal text-zinc-950 placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-600"
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Category
          <select
            name="category"
            value={formData.category}
            onChange={handleCategoryChange}
            className="rounded-lg border border-warm-border bg-surface px-3 py-2 text-sm font-normal text-zinc-950 dark:text-zinc-50"
          >
            <option value="">— Select —</option>
            {categoryOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Clothing Type
          <select
            name="clothingType"
            value={formData.clothingType}
            onChange={handleSelectChange}
            disabled={!formData.category}
            className="rounded-lg border border-warm-border bg-surface px-3 py-2 text-sm font-normal text-zinc-950 disabled:opacity-50 dark:text-zinc-50"
          >
            <option value="">
              {formData.category ? "— Select —" : "Choose a category first"}
            </option>
            {clothingTypeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        {selectFields.map((field) => (
          <label
            key={field.name}
            className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200"
          >
            {field.label}
            <select
              name={field.name}
              value={formData[field.name as keyof typeof formData] as string}
              onChange={handleSelectChange}
              className="rounded-lg border border-warm-border bg-surface px-3 py-2 text-sm font-normal text-zinc-950 dark:text-zinc-50"
            >
              <option value="">— Select —</option>
              {field.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        Photo
        <input
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="text-sm text-zinc-700 dark:text-zinc-200"
        />
      </label>

      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt="Selected clothing item preview"
          className="h-40 w-40 rounded-lg border border-warm-border object-cover"
        />
      )}

      <label className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        <input
          type="checkbox"
          name="favorite"
          checked={formData.favorite}
          onChange={handleChange}
          className="h-4 w-4"
        />
        Favorite
      </label>

      {uploadError && (
        <p className="text-sm text-red-600 dark:text-red-400">{uploadError}</p>
      )}

      <button
        type="submit"
        disabled={uploading}
        className="self-start rounded-xl bg-zinc-950 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        {uploading ? "Uploading photo..." : initialItem ? "Save changes" : "Save item"}
      </button>
    </form>
  );
}

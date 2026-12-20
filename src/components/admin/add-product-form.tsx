
"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  addProduct,
  fetchCategories,
  uploadToCloudinary,
} from "@/lib/api";

import { CategoryType } from "@/lib/types";
import { ITiptapContent, ITiptapNode } from "@/lib/models";

import ProductDescriptionEditor from "./ProductDescriptionEditor";

const emptyDescription: ITiptapContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

function hasDescriptionContent(nodes: ITiptapNode[]): boolean {
  return nodes.some((node) => {
    if (node.text?.trim()) return true;

    if (node.content?.length) {
      return hasDescriptionContent(node.content);
    }

    return false;
  });
}

export default function AddProductForm({
  onProductAdded,
}: {
  onProductAdded: () => void;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [category, setCategory] = useState("");

  const [description, setDescription] =
    useState<ITiptapContent>(emptyDescription);

  const [categories, setCategories] = useState<CategoryType[]>([]);

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  async function getCategories() {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
    }
  }

  useEffect(() => {
    getCategories();
  }, []);

  // Image selection
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    setImage(file);

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview(file ? URL.createObjectURL(file) : null);
  };

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Submit product
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      return toast.error("Please enter a product name");
    }

    if (!category) {
      return toast.error("Please select a category");
    }

    if (!image) {
      return toast.error("Please upload a product image");
    }

    if (!hasDescriptionContent(description.content)) {
      return toast.error("Please enter a product description");
    }

    setLoading(true);

    try {
      setIsUploading(true);

      const imageUrl = await uploadToCloudinary(image);

      if (!imageUrl) {
        throw new Error("Image upload failed");
      }

      setIsUploading(false);

      const data = await addProduct({
        name: name.trim(),
        shortDescription: shortDescription.trim(),
        categoryId: category,
        imageUrl,
        description,
      });

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (!data) {
        throw new Error("Failed to add product");
      }

      toast.success("Product added successfully!");

      onProductAdded();
      router.push("/admin/products");
    } catch (error) {
      console.error("Error adding product:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Error adding product. Please try again."
      );
    } finally {
      setIsUploading(false);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Product Name */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Product Name
        </label>

        <Input
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      {/* Short Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Short Description
        </label>

        <Textarea
          placeholder="Write a short description for product listings..."
          value={shortDescription}
          onChange={(e) =>
            setShortDescription(e.target.value.slice(0, 300))
          }
          maxLength={300}
          rows={3}
          className="resize-none"
        />

        <p className="text-right text-xs text-gray-500">
          {shortDescription.length}/300 characters
        </p>
      </div>

      {/* Rich Text Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Product Description
        </label>

        <ProductDescriptionEditor
          value={description}
          onChange={setDescription}
        />
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Product Category
        </label>

        <Select
          value={category}
          onValueChange={setCategory}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>

          <SelectContent>
            {categories.map((cat) => (
              <SelectItem
                key={cat.id.toString()}
                value={cat.id.toString()}
              >
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Product Image */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-600">
          Upload Product Image
        </label>

        <Input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          required
        />
      </div>

      {/* Image Preview */}
      {imagePreview && (
        <div className="flex justify-center">
          <Image
            unoptimized
            src={imagePreview}
            alt="Product Preview"
            width={150}
            height={150}
            className="rounded-lg shadow-md object-cover"
          />
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={loading || isUploading}
        className="w-full"
      >
        {isUploading
          ? "Uploading Image..."
          : loading
            ? "Adding Product..."
            : "Add Product"}
      </Button>

    </form>
  );
}


"use client";

import { useState, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import mongoose from "mongoose";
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

import { Label } from "../ui/label";

import { CategoryType } from "@/lib/types";

import {
  fetchCategories,
  fetchProduct,
  updateProduct,
  uploadToCloudinary,
} from "@/lib/api";

import ProductDescriptionEditor from "./ProductDescriptionEditor";
import { ITiptapContent, ITiptapNode } from "@/lib/models";

// Empty Tiptap document
const emptyDescription: ITiptapContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [],
    },
  ],
};

// Check if description contains text
function hasDescriptionContent(nodes: ITiptapNode[]): boolean {
  return nodes.some((node) => {
    if (node.text?.trim()) return true;

    if (node.content?.length) {
      return hasDescriptionContent(node.content);
    }

    return false;
  });
}

export default function EditProductForm({
  productId,
  onProductUpdated,
}: {
  productId: string;
  onProductUpdated: () => void;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [category, setCategory] = useState("");

  const [description, setDescription] =
    useState<ITiptapContent>(emptyDescription);

  const [categories, setCategories] = useState<CategoryType[]>([]);

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch categories
  useEffect(() => {
    async function getCategories() {
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      }
    }

    getCategories();
  }, []);

  // Fetch existing product
  useEffect(() => {
    async function getProduct() {
      try {
        setFetching(true);

        const product = await fetchProduct(
          new mongoose.Types.ObjectId(productId)
        );

        setName(product.name);

        setShortDescription(product.shortDescription || "");

        setCategory(
          typeof product.categoryId === "string"
            ? product.categoryId
            : product.categoryId.toString()
        );

        setDescription(
          product.description || emptyDescription
        );

        setPreview(product.imageUrl);
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Failed to load product");
      } finally {
        setFetching(false);
      }
    }

    if (productId) {
      getProduct();
    }
  }, [productId]);

  // Image selection
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Submit updated product
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      return toast.error("Please enter a product name");
    }

    if (!category) {
      return toast.error("Please select a category");
    }

    if (!hasDescriptionContent(description.content)) {
      return toast.error("Please enter a product description");
    }

    if (!preview) {
      return toast.error("Please upload a product image");
    }

    setLoading(true);

    try {
      let imageUrl = preview;

      // Upload new image only if selected
      if (image) {
        const uploadedImage = await uploadToCloudinary(image);

        if (!uploadedImage) {
          throw new Error("Image upload failed");
        }

        imageUrl = uploadedImage;
      }

      // Updated product data
      const productData = {
        name: name.trim(),
        shortDescription: shortDescription.trim(),
        description,
        categoryId: new mongoose.Types.ObjectId(category),
        imageUrl,
      };

      await updateProduct(
        new mongoose.Types.ObjectId(productId),
        productData
      );

      toast.success("Product updated successfully!");

      onProductUpdated();

      router.push("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update product"
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="py-10 text-center text-sm text-gray-500">
        Loading product...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Product Name */}
      <div className="space-y-2">
        <Label>Product Name</Label>

        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product Name"
          required
        />
      </div>

      {/* Short Description */}
      <div className="space-y-2">
        <Label>Short Description</Label>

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
        <Label>Product Description</Label>

        <ProductDescriptionEditor
          value={description}
          onChange={setDescription}
        />
      </div>

      {/* Category Selection */}
      <div className="space-y-2">
        <Label>Product Category</Label>

        <Select
          value={category}
          onValueChange={setCategory}
        >
          <SelectTrigger className="w-full">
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

      {/* Image Upload */}
      <div className="space-y-2">
        <Label htmlFor="productImage">
          Product Image
        </Label>

        <Input
          id="productImage"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
      </div>

      {/* Image Preview */}
      {preview && (
        <div className="flex justify-center">
          <Image
            unoptimized
            src={preview}
            alt="Product Preview"
            width={150}
            height={150}
            className="rounded-md object-cover shadow-md"
          />
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={loading || fetching}
        className="w-full"
      >
        {loading ? "Saving..." : "Save Changes"}
      </Button>

    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import type { ProductType } from "@/lib/types";
import { Card } from "@/components/ui/card";

export default function ProductCard({
  product,
  listView = false,
}: {
  product: ProductType;
  listView?: boolean;
}) {
  const router = useRouter();

  const goToProduct = () => {
    router.push(`/products/${product.slug}`);
  };

  if (listView) {
    return (
      <Card
        className="overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 bg-white p-0 cursor-pointer"
        onClick={goToProduct}
      >
        <div className="flex">
          <div className="relative w-48 flex-shrink-0 flex-1/3">
            <Image
              src={product.imageUrl || "/placeholder.svg"}
              alt={product.name}
              fill
              className="object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>

          <div className="flex-2/3 p-6 flex flex-col justify-center">
            <h3 className="sm:text-xl font-bold text-gray-900 mb-2 capitalize">
              {product.name}
            </h3>

            <p className="text-amber-600 capitalize font-medium">
              {product.categoryId.name}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="group overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-white p-0 relative cursor-pointer"
      onClick={goToProduct}
    >
      <div className="relative aspect-square">
        <Image
          src={product.imageUrl || "/placeholder.svg"}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="font-bold text-lg text-white mb-1 capitalize line-clamp-2 group-hover:text-amber-300 transition-colors">
            {product.name}
          </h3>

          <p className="text-sm text-amber-300 capitalize font-medium">
            {product.categoryId.name}
          </p>
        </div>
      </div>
    </Card>
  );
}

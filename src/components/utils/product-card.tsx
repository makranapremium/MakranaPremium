import Image from "next/image";
import Link from "next/link";
import type { ProductType } from "@/lib/types";
import { Card } from "@/components/ui/card";

export default function ProductCard({
  product,
  listView = false,
}: {
  product: ProductType;
  listView?: boolean;
}) {
  const image = (
    <Image
      src={product.imageUrl || "/about.jpg"}
      alt={product.imageAlt || product.name}
      fill
      sizes={listView ? "33vw" : "(max-width: 540px) 100vw, (max-width: 800px) 50vw, 25vw"}
      className="object-cover transition-transform duration-500 group-hover:scale-110"
    />
  );

  if (listView) {
    return (
      <Link href={`/products/${product.slug}`} className="group block">
        <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 bg-white p-0">
          <div className="flex">
            <div className="relative w-48 min-h-36 flex-shrink-0 flex-1/3 overflow-hidden">{image}</div>
            <div className="flex-2/3 p-6 flex flex-col justify-center">
              <h3 className="sm:text-xl font-bold text-gray-900 mb-2 capitalize">{product.name}</h3>
              <p className="text-amber-700 capitalize font-medium">{product.categoryId?.name}</p>
              {product.shortDescription && <p className="mt-2 hidden text-sm text-gray-600 sm:block">{product.shortDescription}</p>}
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <Card className="overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-white p-0 relative">
        <div className="relative aspect-square">
          {image}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="font-bold text-lg text-white mb-1 capitalize line-clamp-2 group-hover:text-amber-300 transition-colors">{product.name}</h3>
            <p className="text-sm text-amber-300 capitalize font-medium">{product.categoryId?.name}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

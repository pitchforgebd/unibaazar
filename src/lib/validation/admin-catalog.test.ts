import { describe, expect, it } from "vitest";
import {
  categoryFormSchema,
  productFormSchema,
  quickEditSchema,
} from "@/lib/validation/admin-catalog";
import { seoFieldSchema } from "@/lib/validation/admin-seo";

const long = (length: number) => "ক".repeat(length);

const product = {
  id: "",
  name: long(600),
  slug: "story-book",
  type: "SIMPLE",
  status: "DRAFT",
  brandId: "brand",
  unitId: "",
  categoryIds: ["book"],
  labelIds: [],
  tags: "",
  shortDescription: `<p>${long(30000)}</p>`,
  description: `<p>${long(200000)}</p>`,
  warranty: "",
  returns: "",
  basePrice: "500",
  saleStartsAt: "",
  saleEndsAt: "",
  publishedAt: "",
  lowStockThreshold: "5",
  weightGrams: "",
  lengthCm: "",
  widthCm: "",
  heightCm: "",
  shippingClass: "",
  videoUrl: "",
  featured: false,
  bestSeller: false,
  isNew: false,
  metaTitle: long(500),
  metaDescription: long(5000),
  canonical: `https://unibaazar.com/${"a".repeat(800)}`,
  ogImage: `https://unibaazar.com/${"b".repeat(800)}`,
  focusKeyword: long(300),
  noIndex: false,
  attributeIds: [],
  images: [],
  variants: [
    {
      id: "",
      sku: "SKU-1",
      price: "500",
      salePrice: "",
      costPrice: "",
      stock: "10",
      imageUrl: "",
      status: "ACTIVE",
      isDefault: true,
      valueIds: [],
    },
  ],
};

describe("product text has no length limit", () => {
  it("accepts a long title, descriptions and SEO fields", () => {
    const result = productFormSchema.safeParse(product);
    expect(result.success ? "ok" : result.error.issues[0]?.message).toBe("ok");
  });

  it("still requires a title and descriptions", () => {
    expect(productFormSchema.safeParse({ ...product, name: " " }).success).toBe(false);
    expect(
      productFormSchema.safeParse({ ...product, description: "<p></p>" }).success,
    ).toBe(false);
  });

  it("applies to quick edit and the shared SEO fields too", () => {
    expect(
      quickEditSchema.safeParse({
        id: "p1",
        name: long(600),
        status: "DRAFT",
        price: "500",
        stock: "1",
      }).success,
    ).toBe(true);
    expect(
      seoFieldSchema.safeParse({
        metaTitle: long(500),
        metaDescription: long(5000),
        canonical: "",
        ogImage: "",
        focusKeyword: long(300),
        noIndex: false,
      }).success,
    ).toBe(true);
    expect(categoryFormSchema.shape.focusKeyword.safeParse(long(300)).success).toBe(true);
  });
});

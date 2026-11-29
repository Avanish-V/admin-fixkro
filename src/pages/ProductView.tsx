import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Pencil,
  Package,
  Layers,
  IndianRupee,
  CheckCircle2,
  Calendar,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchCategories, CategoryResponse } from "@/api/categories";
import { fetchProductById, fetchProductsByCategory, ProductResponse } from "@/api/products";

const ProductView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, [id]);

  const loadInitialData = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const cats = await fetchCategories();
      setCategories(cats);

      const productIdNum = parseInt(id);
      // Attempt direct fetch first
      try {
        const p = await fetchProductById(productIdNum);
        if (p) {
          setProduct(p);
          return;
        }
      } catch {
        // Fallback
      }

      for (const cat of cats) {
        const products = await fetchProductsByCategory(cat.categoryId);
        const p = products.find((item) => item.productId === productIdNum);
        if (p) {
          setProduct(p);
          break;
        }
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to load product details", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryName = (categoryId: number) => {
    return categories.find((c) => c.categoryId === categoryId)?.title || "Unassigned";
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingState fullPage />
      </AdminLayout>
    );
  }

  if (!product) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
          <p className="text-muted-foreground font-medium">Product not found</p>
          <Button variant="outline" onClick={() => navigate("/products")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full space-y-6"
      >
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/products")}
              className="p-2 rounded-xl bg-secondary/80 text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  {product.title}
                </h1>
                <Badge variant="outline" className="font-mono text-xs">
                  #{product.productId}
                </Badge>
                <Badge className={product.status ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-secondary text-muted-foreground"}>
                  {product.status ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Complete overview of service attributes, inclusions, and catalog configuration.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate(`/products/edit/${product.productId}`)}
              size="sm"
              className="btn-gradient h-8 px-4 text-xs font-semibold gap-1.5 shadow-sm"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Product
            </Button>
          </div>
        </div>

        {/* ── 2-Column Responsive Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
          {/* Main Details (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Overview Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Product Overview</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="w-36 h-36 rounded-xl bg-secondary/40 overflow-hidden shrink-0 border border-border/80 shadow-sm">
                    <img
                      src={product.imageUrl || "/placeholder.svg"}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Service Name</p>
                      <h3 className="text-lg font-bold text-foreground mt-0.5">{product.title}</h3>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge variant="outline" className="text-xs py-1 px-2.5 bg-secondary/50 font-medium">
                        Category: {getCategoryName(product.categoryId)}
                      </Badge>
                      <Badge
                        className={`text-xs py-1 px-2.5 ${
                          product.serviceType === "REPAIR"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {product.serviceType}
                      </Badge>
                      <Badge className={product.status ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-secondary text-muted-foreground"}>
                        {product.status ? "Active in Catalog" : "Hidden / Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inclusions Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground text-sm">Service Includes & Highlights</h2>
                    <p className="text-[11px] text-muted-foreground">
                      Customer facing specifications ({product.descriptions?.length || 0} items)
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {product.descriptions && product.descriptions.length > 0 ? (
                  <div className="space-y-3">
                    {product.descriptions.map((item, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-xl bg-secondary/30 border border-border/60 flex items-start gap-3.5"
                      >
                        <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 border border-primary/20">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-sm">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.shortDescription}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 rounded-xl bg-secondary/20 border-2 border-dashed border-border/80 text-center space-y-2">
                    <p className="text-sm font-semibold text-foreground">No Inclusions Configured</p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                      Click edit product to add features and service breakdown steps.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Pricing Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <IndianRupee className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Pricing Breakdown</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Base Customer Price</p>
                  <p className="text-3xl font-black text-primary mt-1">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="pt-3 border-t border-border/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Tax computation</span>
                    <span className="font-medium text-foreground">Auto at checkout</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Eligible for coupons</span>
                    <span className="font-medium text-foreground">Yes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Classification & Status Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Layers className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Catalog Status</h2>
                </div>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-semibold text-foreground">{getCategoryName(product.categoryId)}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-muted-foreground">Service Type</span>
                  <Badge variant="outline" className="text-[11px] font-medium">
                    {product.serviceType}
                  </Badge>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-muted-foreground">Catalog Visibility</span>
                  <Badge className={product.status ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-secondary text-muted-foreground"}>
                    {product.status ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export default ProductView;

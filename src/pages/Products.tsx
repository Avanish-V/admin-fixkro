import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Trash2, Eye, Filter, Plus, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchCategories, CategoryResponse } from "@/api/categories";
import {
  fetchProductsByCategory,
  deleteProduct,
  toggleProductStatus,
  ProductResponse,
} from "@/api/products";

const Products = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
      if (data.length > 0) {
        setSelectedCategoryId(data[0].categoryId);
      }
    } catch {
      toast({ title: "Error", description: "Failed to load categories", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (selectedCategoryId !== null) {
      loadProducts(selectedCategoryId, statusFilter);
    }
  }, [selectedCategoryId, statusFilter]);

  const loadProducts = async (categoryId: number, status?: string) => {
    setIsLoading(true);
    try {
      const data = await fetchProductsByCategory(categoryId, status);
      setProducts(data);
    } catch {
      toast({ title: "Error", description: "Failed to load products", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteProduct(id);
      toast({ title: "Deleted", description: "Product has been removed" });
      if (selectedCategoryId !== null) loadProducts(selectedCategoryId, statusFilter);
    } catch {
      toast({ title: "Error", description: "Failed to delete product", variant: "destructive" });
    }
  };

  const handleToggleStatus = async (productId: number, currentStatus: boolean, title: string) => {
    try {
      const newStatus = !currentStatus;
      await toggleProductStatus(productId, newStatus);

      // Update local state
      setProducts((prev) =>
        prev.map((p) =>
          p.productId === productId ? { ...p, status: newStatus } : p
        )
      );

      toast({
        title: newStatus ? "Activated" : "Deactivated",
        description: `${title} is now ${newStatus ? "active" : "inactive"}`,
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update product status",
        variant: "destructive",
      });
    }
  };

  const selectedCategoryName =
    categories.find((c) => c.categoryId === selectedCategoryId)?.title || "All Categories";

  return (
    <AdminLayout>
      <div className="w-full space-y-4 sm:space-y-6">
        {/* Page Header with authoritative Add Product action */}
        <PageHeader
          title="Products & Services"
          description="Manage repair catalogs, service pricing, and active status"
          action={{
            label: "Add Product",
            onClick: () => navigate("/products/new"),
            icon: Plus,
          }}
        />

        {/* Clean, Mobile-Adaptable Filters Bar */}
        <div className="glass-card p-3 rounded-xl border border-border/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            {/* Category Select (No Label, Clean Placeholder) */}
            <Select
              value={selectedCategoryId?.toString() || ""}
              onValueChange={(v) => setSelectedCategoryId(parseInt(v))}
            >
              <SelectTrigger className="w-full sm:w-[220px] bg-secondary/40 border-border/50 text-xs sm:text-sm h-10">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.categoryId} value={cat.categoryId.toString()}>
                    {cat.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Select (No Label, Clean Placeholder) */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[140px] bg-secondary/40 border-border/50 text-xs sm:text-sm h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Category Badge & Count */}
          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-muted-foreground pt-1 sm:pt-0 border-t border-border/20 sm:border-t-0">
            {selectedCategoryId && (
              <Badge variant="secondary" className="gap-1 text-xs">
                {selectedCategoryName}
                <button
                  onClick={() => setSelectedCategoryId(categories[0]?.categoryId || null)}
                  className="ml-1 hover:text-destructive"
                  title="Clear filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            <span className="font-medium whitespace-nowrap">
              Showing {products.length} {products.length === 1 ? "service" : "services"}
            </span>
          </div>
        </div>

        {/* Content Table Area */}
        <div className="glass-card overflow-x-auto rounded-xl border border-border/50 w-full">
          {isLoading ? (
            <LoadingState fullPage />
          ) : (
            <Table className="min-w-[680px] w-full">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Image</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Service Title</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Type</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Price</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Status</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs text-right whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground text-xs sm:text-sm">
                      No products found for this category and filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product, index) => (
                    <motion.tr
                      key={product.productId}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className="table-row-hover border-border/30"
                    >
                      {/* Image */}
                      <TableCell className="py-2.5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-secondary/50 overflow-hidden shrink-0 border border-border/30">
                          <img
                            src={product.imageUrl || "/placeholder.svg"}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </TableCell>

                      {/* Title */}
                      <TableCell className="py-2.5 font-medium text-foreground text-xs sm:text-sm">
                        <span className="line-clamp-1 max-w-[200px]" title={product.title}>
                          {product.title}
                        </span>
                      </TableCell>

                      {/* Type */}
                      <TableCell className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
                            product.serviceType === "REPAIR"
                              ? "bg-destructive/10 text-destructive border border-destructive/20"
                              : "bg-info/10 text-info border border-info/20"
                          }`}
                        >
                          {product.serviceType}
                        </span>
                      </TableCell>

                      {/* Price */}
                      <TableCell className="py-2.5 font-semibold text-primary text-xs sm:text-sm whitespace-nowrap">
                        ₹{product.price.toLocaleString("en-IN")}
                      </TableCell>

                      {/* Interactive Switch Status */}
                      <TableCell className="py-2.5">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={product.status}
                            onCheckedChange={() =>
                              handleToggleStatus(product.productId, product.status, product.title)
                            }
                            className="scale-90 sm:scale-100 data-[state=checked]:bg-green-600"
                          />
                          <span
                            className={`text-[11px] sm:text-xs font-medium min-w-[42px] ${
                              product.status ? "text-green-500 font-semibold" : "text-muted-foreground"
                            }`}
                          >
                            {product.status ? "Active" : "Disabled"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/products/${product.productId}`)}
                            className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/products/edit/${product.productId}`)}
                            className="h-7 w-7 sm:h-8 sm:w-8 text-blue-500 hover:text-blue-400 hover:bg-blue-500/10"
                            title="Edit Product"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(product.productId)}
                            className="h-7 w-7 sm:h-8 sm:w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Products;
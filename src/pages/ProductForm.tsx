import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Package,
  Layers,
  CheckCircle2,
  IndianRupee,
  ImageIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { fetchCategories, CategoryResponse, ProductDescription } from "@/api/categories";
import {
  createProduct,
  updateProduct,
  fetchProductById,
  fetchProductsByCategory,
  CreateProductRequest,
  UpdateProductRequest,
} from "@/api/products";

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<CreateProductRequest>({
    title: "",
    categoryId: 0,
    serviceType: "REPAIR",
    imageUrl: "",
    price: 0,
    status: true,
    descriptions: [],
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
      if (!isEditing && data.length > 0 && formData.categoryId === 0) {
        setFormData((prev) => ({ ...prev, categoryId: data[0].categoryId }));
      }
    } catch {
      toast({ title: "Error", description: "Failed to load categories", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id, categories]);

  const loadProduct = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const productIdNum = parseInt(id);
      try {
        const product = await fetchProductById(productIdNum);
        if (product) {
          setFormData({
            title: product.title,
            categoryId: product.categoryId,
            serviceType: product.serviceType,
            imageUrl: product.imageUrl,
            price: product.price,
            status: product.status,
            descriptions: product.descriptions || [],
          });
          return;
        }
      } catch {
        // Fallback
      }

      for (const cat of categories) {
        const products = await fetchProductsByCategory(cat.categoryId);
        const product = products.find((p) => p.productId === productIdNum);
        if (product) {
          setFormData({
            title: product.title,
            categoryId: product.categoryId,
            serviceType: product.serviceType,
            imageUrl: product.imageUrl,
            price: product.price,
            status: product.status,
            descriptions: product.descriptions || [],
          });
          break;
        }
      }
    } catch {
      toast({ title: "Error", description: "Failed to load product details", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({ title: "Validation Error", description: "Please enter product title", variant: "destructive" });
      return;
    }
    if (!formData.categoryId) {
      toast({ title: "Validation Error", description: "Please select a category", variant: "destructive" });
      return;
    }
    if (formData.price <= 0) {
      toast({ title: "Validation Error", description: "Please enter a valid price", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        await updateProduct(parseInt(id!), formData as UpdateProductRequest);
        toast({ title: "Success", description: "Product updated successfully" });
      } else {
        await createProduct(formData);
        toast({ title: "Success", description: "Product created successfully" });
      }
      navigate("/products");
    } catch (error: any) {
      toast({ title: "Error", description: error?.message || "Failed to save product", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const addDescriptionItem = () => {
    setFormData({
      ...formData,
      descriptions: [...formData.descriptions, { title: "", shortDescription: "" }],
    });
  };

  const removeDescriptionItem = (index: number) => {
    setFormData({
      ...formData,
      descriptions: formData.descriptions.filter((_, i) => i !== index),
    });
  };

  const updateDescriptionItem = (index: number, field: keyof ProductDescription, value: string) => {
    const newList = [...formData.descriptions];
    newList[index] = { ...newList[index], [field]: value };
    setFormData({ ...formData, descriptions: newList });
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingState fullPage />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full space-y-5"
      >
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/70">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/products")}
              className="p-2 rounded-lg bg-card text-muted-foreground hover:text-foreground border border-border transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold text-foreground">
                {isEditing ? "Edit Product" : "New Product"}
              </h1>
              {isEditing && (
                <Badge variant="outline" className="font-mono text-xs">
                  #{id}
                </Badge>
              )}
              <Badge className={formData.status ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-secondary text-muted-foreground"}>
                {formData.status ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/products")}
              className="h-8 px-3.5 text-xs font-medium"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              size="sm"
              className="btn-gradient h-8 px-4 text-xs font-semibold gap-1.5 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </div>

        {/* ── 2-Column Clean Workspace Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-start">
          {/* ══════ LEFT (8 Cols) ══════ */}
          <div className="lg:col-span-8 space-y-5">
            {/* General Info */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <Package className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">General Information</h2>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <Input
                  placeholder="Product Title *"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-card border-border text-sm h-10 font-medium"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    value={formData.categoryId ? formData.categoryId.toString() : ""}
                    onValueChange={(value) => setFormData({ ...formData, categoryId: parseInt(value) })}
                  >
                    <SelectTrigger className="bg-card border-border h-10 text-sm">
                      <SelectValue placeholder="Select Category *" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.categoryId} value={category.categoryId.toString()}>
                          {category.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={formData.serviceType}
                    onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
                  >
                    <SelectTrigger className="bg-card border-border h-10 text-sm">
                      <SelectValue placeholder="Service Type *" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="REPAIR">Repair</SelectItem>
                      <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                      <SelectItem value="INSTALLATION">Installation</SelectItem>
                      <SelectItem value="INSPECTION">Inspection</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Service Inclusions */}
            <div className="admin-card overflow-hidden">
              <div className="section-header flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">
                    Inclusions ({formData.descriptions.length})
                  </h2>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDescriptionItem}
                  className="h-7 text-xs px-2.5 gap-1 font-medium"
                >
                  <Plus className="w-3 h-3 text-primary" />
                  Add
                </Button>
              </div>

              <div className="p-5 space-y-3">
                {formData.descriptions.map((item, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg bg-secondary/30 border border-border/70 flex items-center gap-3"
                  >
                    <span className="text-xs font-semibold text-muted-foreground w-6 text-center shrink-0">
                      #{index + 1}
                    </span>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <div className="md:col-span-5">
                        <Input
                          placeholder="Title (e.g. Jet Pump Wash)"
                          value={item.title}
                          onChange={(e) => updateDescriptionItem(index, "title", e.target.value)}
                          className="bg-card border-border h-9 text-xs"
                        />
                      </div>
                      <div className="md:col-span-7">
                        <Input
                          placeholder="Description (e.g. Complete high pressure coil wash)"
                          value={item.shortDescription}
                          onChange={(e) => updateDescriptionItem(index, "shortDescription", e.target.value)}
                          className="bg-card border-border h-9 text-xs"
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDescriptionItem(index)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}

                {formData.descriptions.length === 0 && (
                  <div className="py-8 text-center border-2 border-dashed border-border/80 rounded-lg">
                    <p className="text-xs text-muted-foreground">No inclusions added yet. Click &quot;Add&quot; above to add service items.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ══════ RIGHT (4 Cols) ══════ */}
          <div className="lg:col-span-4 space-y-5">
            {/* Cover Image */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Cover Image</h2>
                </div>
              </div>

              <div className="p-5">
                <ImageUpload
                  label=""
                  folder="products"
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Price (₹)</h2>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm">
                    ₹
                  </span>
                  <Input
                    type="number"
                    min="0"
                    placeholder="Price *"
                    value={formData.price || ""}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                    className="pl-8 bg-card border-border font-bold text-base h-10"
                  />
                </div>

                <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Customer Total:</span>
                  <span className="text-base font-bold text-primary">
                    ₹{(formData.price || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Status</h2>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/70">
                  <span className="text-xs font-semibold text-foreground">
                    {formData.status ? "Active (Visible)" : "Inactive (Hidden)"}
                  </span>
                  <Switch
                    checked={formData.status}
                    onCheckedChange={(checked) => setFormData({ ...formData, status: checked })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export default ProductForm;

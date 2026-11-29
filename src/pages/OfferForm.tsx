import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  CalendarIcon,
  ArrowLeft,
  Tag,
  Package,
  Percent,
  Users,
  Clock,
  Hash,
  Sparkles,
  Save,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { fetchCategories, CategoryResponse } from "@/api/categories";
import { fetchAllProducts, ProductResponse } from "@/api/products";
import { createOffer, updateOffer, fetchOfferById, CreateOfferRequest } from "@/api/offers";

const OfferForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { toast } = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [products, setProducts] = useState<ProductResponse[]>([]);

  const [formData, setFormData] = useState({
    offerCode: "",
    shortDescription: "",
    targetType: "ALL", // "ALL", "CATEGORY", "PRODUCT"
    categoryId: "all",
    productId: "all",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: 0,
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
    limit: 0,
    userType: "REGULAR" as "FIRST_USER" | "REGULAR",
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [categoriesData, productsData] = await Promise.all([
        fetchCategories(),
        fetchAllProducts(),
      ]);
      setCategories(categoriesData);
      setProducts(productsData);

      if (isEditing && id) {
        const offer = await fetchOfferById(id);
        let targetType = "ALL";
        if (offer.productId) targetType = "PRODUCT";
        else if (offer.categoryId) targetType = "CATEGORY";

        setFormData({
          offerCode: offer.offerCode || "",
          shortDescription: offer.shortDescription || "",
          targetType: targetType,
          categoryId: offer.categoryId ? offer.categoryId.toString() : "all",
          productId: offer.productId ? offer.productId.toString() : "all",
          discountType: offer.discountType || "PERCENTAGE",
          discountValue: offer.discountValue || 0,
          expiryDate: offer.expiryDate ? new Date(offer.expiryDate) : new Date(),
          limit: offer.limit ?? 0,
          userType: offer.userType || "REGULAR",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to load offer information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on selected category
  const filteredProducts = useMemo(() => {
    if (!formData.categoryId || formData.categoryId === "all") {
      return products;
    }
    return products.filter((p) => p.categoryId.toString() === formData.categoryId);
  }, [formData.categoryId, products]);

  const handleCategoryChange = (catId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryId: catId,
      productId: "all",
    }));
  };

  const handleSave = async () => {
    if (!formData.offerCode.trim()) {
      toast({ title: "Validation Error", description: "Offer code is required", variant: "destructive" });
      return;
    }

    if (formData.discountValue <= 0) {
      toast({ title: "Validation Error", description: "Discount value must be greater than 0", variant: "destructive" });
      return;
    }

    try {
      setSaving(true);
      const payload: CreateOfferRequest = {
        offerCode: formData.offerCode.trim().toUpperCase(),
        shortDescription: formData.shortDescription.trim() || undefined,
        categoryId:
          formData.targetType !== "ALL" && formData.categoryId !== "all"
            ? parseInt(formData.categoryId)
            : null,
        productId:
          formData.targetType === "PRODUCT" && formData.productId !== "all"
            ? parseInt(formData.productId)
            : null,
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        expiryDate: formData.expiryDate.toISOString(),
        limit: Number(formData.limit) || 0,
        userType: formData.userType,
      };

      if (isEditing && id) {
        await updateOffer(id, payload);
        toast({ title: "Updated", description: "Offer has been successfully updated" });
      } else {
        await createOffer(payload);
        toast({ title: "Created", description: "New offer created successfully" });
      }
      navigate("/offers");
    } catch {
      toast({
        title: "Save Failed",
        description: "Unable to save offer. Please check your inputs.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <LoadingState fullPage />
      </AdminLayout>
    );
  }

  const selectedCategoryObj = categories.find(
    (c) => c.categoryId.toString() === formData.categoryId
  );
  const selectedProductObj = products.find(
    (p) => p.productId.toString() === formData.productId
  );

  const daysRemaining = differenceInDays(formData.expiryDate, new Date());

  return (
    <AdminLayout>
      <div className="w-full space-y-4 sm:space-y-6">
        {/* Top Header & Authoritative Actions Bar (Responsive for phones) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 glass-card p-3 sm:p-4 rounded-xl border border-border/50">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate("/offers")}
              className="h-8 w-8 sm:h-9 sm:w-9 bg-secondary/50 hover:bg-secondary border-border/50 shrink-0"
              title="Back to Offers"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
                {isEditing ? `Edit: ${formData.offerCode}` : "Create New Offer"}
              </h1>
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">
                {isEditing
                  ? "Update campaign discount rules and scope"
                  : "Configure promotional discount coupon"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => navigate("/offers")}
              disabled={saving}
              className="text-xs h-9 flex-1 sm:flex-none sm:px-4 border-border/50 justify-center"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="btn-gradient text-xs h-9 flex-1 sm:flex-none sm:px-5 gap-1.5 justify-center"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : isEditing ? "Save" : "Create Offer"}
            </Button>
          </div>
        </div>

        {/* 12-Column Responsive Full-Space Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 w-full">
          {/* Main Form Area (8 cols on desktop, full width on phone) */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-6 order-2 lg:order-1">
            {/* Card 1: Offer Identification */}
            <div className="glass-card p-4 sm:p-6 rounded-xl border border-border/50 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                <Tag className="w-4 h-4 text-primary" />
                <h3 className="text-xs sm:text-sm font-semibold text-foreground tracking-wide uppercase">
                  Offer Identification
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {/* Coupon Code Input */}
                <div className="space-y-1">
                  <Input
                    placeholder="Offer Code (e.g. FIXITO50, DIWALI20)"
                    value={formData.offerCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        offerCode: e.target.value.toUpperCase().replace(/\s+/g, ""),
                      })
                    }
                    className="bg-secondary/40 font-mono text-sm sm:text-base font-semibold tracking-wider h-10 sm:h-11 border-border/50"
                  />
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Uppercase coupon code entered by customers
                  </p>
                </div>

                {/* User Type Selector */}
                <div className="space-y-1">
                  <Select
                    value={formData.userType}
                    onValueChange={(val: "FIRST_USER" | "REGULAR") =>
                      setFormData({ ...formData, userType: val })
                    }
                  >
                    <SelectTrigger className="bg-secondary/40 h-10 sm:h-11 border-border/50 text-xs sm:text-sm">
                      <SelectValue placeholder="Customer Eligibility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="REGULAR">
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <Users className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>All Customers (Regular)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="FIRST_USER">
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <Sparkles className="w-3.5 h-3.5 text-primary" />
                          <span>First Time Customers Only</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Applicable customer group for this promotion
                  </p>
                </div>
              </div>

              {/* Tagline / Short Description */}
              <div className="space-y-1">
                <Input
                  placeholder="Short Tagline (e.g. Flat ₹50 off on your first booking)"
                  value={formData.shortDescription}
                  onChange={(e) =>
                    setFormData({ ...formData, shortDescription: e.target.value })
                  }
                  className="bg-secondary/40 text-xs sm:text-sm h-10 sm:h-11 border-border/50"
                />
                <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                  Customer-facing tagline displayed on offer banners and lists
                </p>
              </div>
            </div>

            {/* Card 2: Discount & Pricing Configuration */}
            <div className="glass-card p-4 sm:p-6 rounded-xl border border-border/50 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                <Percent className="w-4 h-4 text-primary" />
                <h3 className="text-xs sm:text-sm font-semibold text-foreground tracking-wide uppercase">
                  Discount & Value
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {/* Discount Type Selector */}
                <div className="space-y-1">
                  <Select
                    value={formData.discountType}
                    onValueChange={(val: "PERCENTAGE" | "FIXED") =>
                      setFormData({ ...formData, discountType: val })
                    }
                  >
                    <SelectTrigger className="bg-secondary/40 h-10 sm:h-11 border-border/50 text-xs sm:text-sm">
                      <SelectValue placeholder="Discount Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <Percent className="w-3.5 h-3.5 text-primary" />
                          <span>Percentage (%)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="FIXED">
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <span className="font-bold text-primary">₹</span>
                          <span>Fixed Amount (₹)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Method of calculation
                  </p>
                </div>

                {/* Discount Value */}
                <div className="space-y-1">
                  <div className="relative">
                    <Input
                      type="number"
                      min="1"
                      placeholder={
                        formData.discountType === "PERCENTAGE"
                          ? "Discount % (e.g. 20)"
                          : "Discount ₹ (e.g. 150)"
                      }
                      value={formData.discountValue || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discountValue: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="bg-secondary/40 h-10 sm:h-11 border-border/50 pr-8 sm:pr-10 text-xs sm:text-sm font-semibold"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                      {formData.discountType === "PERCENTAGE" ? "%" : "₹"}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Value applied to order
                  </p>
                </div>

                {/* Usage Limit */}
                <div className="space-y-1">
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="number"
                      min="0"
                      placeholder="Limit (0 for unlimited)"
                      value={formData.limit === 0 ? "" : formData.limit}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          limit: parseInt(e.target.value) || 0,
                        })
                      }
                      className="bg-secondary/40 h-10 sm:h-11 border-border/50 pl-9 text-xs sm:text-sm"
                    />
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Max redemptions (0 = unlimited)
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3: Scope & Applicability */}
            <div className="glass-card p-4 sm:p-6 rounded-xl border border-border/50 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                <Package className="w-4 h-4 text-primary" />
                <h3 className="text-xs sm:text-sm font-semibold text-foreground tracking-wide uppercase">
                  Service Applicability Scope
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {/* Scope selector */}
                <div className="space-y-1">
                  <Select
                    value={formData.targetType}
                    onValueChange={(val) =>
                      setFormData({
                        ...formData,
                        targetType: val,
                        categoryId: "all",
                        productId: "all",
                      })
                    }
                  >
                    <SelectTrigger className="bg-secondary/40 h-10 sm:h-11 border-border/50 text-xs sm:text-sm">
                      <SelectValue placeholder="Select Scope" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Services (Storewide)</SelectItem>
                      <SelectItem value="CATEGORY">Specific Category</SelectItem>
                      <SelectItem value="PRODUCT">Specific Product</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                    Target services where applicable
                  </p>
                </div>

                {/* Category selector */}
                {formData.targetType !== "ALL" && (
                  <div className="space-y-1">
                    <Select
                      value={formData.categoryId}
                      onValueChange={handleCategoryChange}
                    >
                      <SelectTrigger className="bg-secondary/40 h-10 sm:h-11 border-border/50 text-xs sm:text-sm">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Choose a Category</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem
                            key={cat.categoryId}
                            value={cat.categoryId.toString()}
                          >
                            {cat.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                      Target category
                    </p>
                  </div>
                )}

                {/* Product selector */}
                {formData.targetType === "PRODUCT" && (
                  <div className="space-y-1">
                    <Select
                      value={formData.productId}
                      onValueChange={(val) =>
                        setFormData({ ...formData, productId: val })
                      }
                      disabled={formData.categoryId === "all"}
                    >
                      <SelectTrigger className="bg-secondary/40 h-10 sm:h-11 border-border/50 text-xs sm:text-sm">
                        <SelectValue
                          placeholder={
                            formData.categoryId === "all"
                              ? "Select Category First"
                              : "Select Product"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Choose a Product</SelectItem>
                        {filteredProducts.map((prod) => (
                          <SelectItem
                            key={prod.productId}
                            value={prod.productId.toString()}
                          >
                            {prod.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground px-1">
                      Target service item
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar Area (4 cols on desktop, on top or below on phone) */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6 order-1 lg:order-2">
            {/* Live Voucher Preview Card */}
            <div className="glass-card p-4 sm:p-5 rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 via-background to-secondary/30 relative overflow-hidden">
              <div className="flex items-center justify-between pb-2.5 border-b border-border/40">
                <span className="text-[11px] sm:text-xs uppercase font-bold tracking-wider text-primary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Live Voucher Preview
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  FIXITO VOUCHER
                </span>
              </div>

              {/* Voucher Ticket Box */}
              <div className="mt-3 p-3.5 sm:p-4 rounded-xl bg-card border border-dashed border-primary/40 relative shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <code className="text-base sm:text-lg font-black tracking-widest text-primary font-mono uppercase">
                      {formData.offerCode || "COUPONCODE"}
                    </code>
                    <h4 className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5 sm:mt-1">
                      {formData.discountType === "PERCENTAGE"
                        ? `${formData.discountValue || 0}% OFF`
                        : `₹${formData.discountValue || 0} FLAT OFF`}
                    </h4>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[9px] sm:text-[10px] font-semibold border-primary/40 text-primary shrink-0"
                  >
                    {formData.userType === "FIRST_USER" ? "1st Order" : "All Users"}
                  </Badge>
                </div>

                <p className="text-[11px] sm:text-xs text-muted-foreground mt-2 line-clamp-2 italic">
                  {formData.shortDescription || "Special limited time discount on FIXITO services."}
                </p>

                <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[10px] sm:text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1 truncate">
                    <Clock className="w-3 h-3 shrink-0" />
                    Valid till {format(formData.expiryDate, "dd MMM yyyy")}
                  </span>
                  <span className="shrink-0 ml-1">
                    {formData.limit === 0 ? "Unlimited" : `${formData.limit} Uses`}
                  </span>
                </div>
              </div>
            </div>

            {/* Validity & Schedule */}
            <div className="glass-card p-4 sm:p-5 rounded-xl border border-border/50 space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                <Clock className="w-4 h-4 text-primary" />
                <h3 className="text-xs sm:text-sm font-semibold text-foreground tracking-wide uppercase">
                  Validity Period
                </h3>
              </div>

              <div className="space-y-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-secondary/40 border-border/50 h-10 sm:h-11 text-xs sm:text-sm"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                      {format(formData.expiryDate, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 max-w-[95vw]" align="center">
                    <Calendar
                      mode="single"
                      selected={formData.expiryDate}
                      onSelect={(date) => date && setFormData({ ...formData, expiryDate: date })}
                      initialFocus
                      className="p-3"
                    />
                  </PopoverContent>
                </Popover>

                <div className="flex items-center justify-between px-1 text-[11px] sm:text-xs text-muted-foreground">
                  <span>Expiration status:</span>
                  <span
                    className={cn(
                      "font-semibold",
                      daysRemaining < 0
                        ? "text-destructive"
                        : daysRemaining <= 7
                        ? "text-amber-500"
                        : "text-green-500"
                    )}
                  >
                    {daysRemaining < 0
                      ? "Expired"
                      : daysRemaining === 0
                      ? "Expires Today"
                      : `${daysRemaining} days remaining`}
                  </span>
                </div>
              </div>
            </div>

            {/* Scope Summary Checklist */}
            <div className="glass-card p-4 sm:p-5 rounded-xl border border-border/50 space-y-3">
              <h4 className="text-[11px] sm:text-xs uppercase font-bold tracking-wider text-muted-foreground">
                Applicability Summary
              </h4>
              <div className="space-y-1.5 sm:space-y-2 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-border/20">
                  <span className="text-muted-foreground">Scope</span>
                  <span className="font-semibold text-foreground">
                    {formData.targetType === "ALL"
                      ? "All Services"
                      : formData.targetType === "CATEGORY"
                      ? "Specific Category"
                      : "Single Service"}
                  </span>
                </div>

                {formData.targetType !== "ALL" && (
                  <div className="flex items-center justify-between py-1 border-b border-border/20">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-semibold text-foreground truncate max-w-[140px]">
                      {selectedCategoryObj?.title || "None selected"}
                    </span>
                  </div>
                )}

                {formData.targetType === "PRODUCT" && (
                  <div className="flex items-center justify-between py-1 border-b border-border/20">
                    <span className="text-muted-foreground">Product</span>
                    <span className="font-semibold text-foreground truncate max-w-[140px]">
                      {selectedProductObj?.title || "None selected"}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between py-1 border-b border-border/20">
                  <span className="text-muted-foreground">Audience</span>
                  <span className="font-semibold text-foreground">
                    {formData.userType === "FIRST_USER" ? "First Order" : "Regular Customers"}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-muted-foreground">Max Redemptions</span>
                  <span className="font-semibold text-foreground">
                    {formData.limit === 0 ? "Unlimited" : formData.limit}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default OfferForm;
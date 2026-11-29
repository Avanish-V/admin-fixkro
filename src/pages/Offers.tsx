import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pencil,
  Trash2,
  Copy,
  Check,
  Search,
  Tag,
  Sparkles,
  Percent,
  Clock,
  Plus,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Offer, fetchOffers, deleteOffer, toggleOfferStatus } from "@/api/offers";

const Offers = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      setLoading(true);
      const data = await fetchOffers();
      setOffers(data);
    } catch {
      toast({
        title: "Error",
        description: "Failed to load offers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/offers/new");
  };

  const handleEdit = (offer: Offer) => {
    navigate(`/offers/${offer.id}/edit`);
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to delete offer "${code}"?`)) return;
    try {
      await deleteOffer(id);
      setOffers((prev) => prev.filter((o) => o.id !== id));
      toast({ title: "Deleted", description: `Offer "${code}" has been removed` });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete offer",
        variant: "destructive",
      });
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      setTogglingId(id);
      const updated = await toggleOfferStatus(id);
      setOffers((prev) => prev.map((o) => (o.id === id ? updated : o)));
      toast({
        title: "Status Updated",
        description: `Offer is now ${updated.status === "ACTIVE" ? "Active" : "Inactive"}`,
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update offer status",
        variant: "destructive",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "Copied!", description: `Coupon code "${code}" copied` });
  };

  // Filtered offers
  const filteredOffers = useMemo(() => {
    return offers.filter((item) => {
      const matchesSearch =
        item.offerCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.shortDescription &&
          item.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.categoryName &&
          item.categoryName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.productName &&
          item.productName.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [offers, searchQuery, statusFilter]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = offers.length;
    const active = offers.filter((o) => o.status === "ACTIVE").length;
    const inactive = offers.filter((o) => o.status === "INACTIVE").length;
    const firstUser = offers.filter((o) => o.userType === "FIRST_USER").length;
    return { total, active, inactive, firstUser };
  }, [offers]);

  return (
    <AdminLayout>
      <div className="w-full space-y-4 sm:space-y-6">
        {/* Top Page Header */}
        <PageHeader
          title="Offers & Vouchers"
          description="Manage promotional campaigns, discount coupons, and customer incentives"
          action={{
            label: "Create Offer",
            onClick: handleCreate,
            icon: Plus,
          }}
        />

        {/* Quick Stats Grid (Phone friendly 2 cols on mobile, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Total Offers
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-0.5 sm:mt-1">
                {metrics.total}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-primary/10 text-primary shrink-0 ml-2">
              <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Active Campaigns
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-green-500 mt-0.5 sm:mt-1">
                {metrics.active}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-green-500/10 text-green-500 shrink-0 ml-2">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Inactive / Paused
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-muted-foreground mt-0.5 sm:mt-1">
                {metrics.inactive}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-secondary text-muted-foreground shrink-0 ml-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                First Order Only
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-primary mt-0.5 sm:mt-1">
                {metrics.firstUser}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-primary/10 text-primary shrink-0 ml-2">
              <Percent className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </div>

        {/* Search & Filter Controls (Mobile responsive) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 glass-card p-3 rounded-xl">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or description..."
              className="pl-9 bg-secondary/40 border-border/50 text-xs sm:text-sm h-9 sm:h-10 w-full"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <Button
              variant={statusFilter === "ALL" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("ALL")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3"
            >
              All ({offers.length})
            </Button>
            <Button
              variant={statusFilter === "ACTIVE" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("ACTIVE")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3"
            >
              Active ({metrics.active})
            </Button>
            <Button
              variant={statusFilter === "INACTIVE" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("INACTIVE")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3"
            >
              Inactive ({metrics.inactive})
            </Button>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <LoadingState fullPage />
        ) : filteredOffers.length === 0 ? (
          <div className="glass-card p-8 sm:p-12 text-center rounded-xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <Tag className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground">No Offers Found</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {searchQuery || statusFilter !== "ALL"
                  ? "Try adjusting your search query or filter"
                  : "Get started by creating your first promotional offer"}
              </p>
            </div>
            {!searchQuery && statusFilter === "ALL" && (
              <Button onClick={handleCreate} className="btn-gradient text-xs sm:text-sm">
                <Plus className="w-4 h-4 mr-1.5" />
                Create First Offer
              </Button>
            )}
          </div>
        ) : (
          <div className="glass-card overflow-x-auto rounded-xl border border-border/50 w-full">
            <Table className="min-w-[720px] w-full">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Offer / Coupon</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Discount</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Scope</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Audience</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Expires</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Usage Limit</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs text-center whitespace-nowrap">Status</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs text-right whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOffers.map((item, index) => {
                  const isExpired = new Date(item.expiryDate) < new Date();
                  const isActive = item.status === "ACTIVE";

                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="table-row-hover border-border/30"
                    >
                      {/* Offer Code & Tagline */}
                      <TableCell className="py-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <code className="px-2 py-0.5 rounded-md bg-primary/15 text-primary font-mono text-xs font-semibold tracking-wider border border-primary/20">
                              {item.offerCode}
                            </code>
                            <button
                              onClick={() => copyCode(item.offerCode, item.id)}
                              title="Copy code"
                              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-green-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                          {item.shortDescription && (
                            <span
                              className="text-[11px] text-muted-foreground truncate max-w-[200px]"
                              title={item.shortDescription}
                            >
                              {item.shortDescription}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Discount Value */}
                      <TableCell className="py-3">
                        <Badge
                          variant="secondary"
                          className="font-bold text-xs px-2 py-0.5 bg-primary/10 text-primary border-transparent whitespace-nowrap"
                        >
                          {item.discountType === "PERCENTAGE"
                            ? `${item.discountValue}% OFF`
                            : `₹${item.discountValue} FLAT`}
                        </Badge>
                      </TableCell>

                      {/* Applicable Target */}
                      <TableCell className="py-3 text-xs">
                        {item.productName ? (
                          <span className="font-medium text-foreground truncate block max-w-[140px]">
                            {item.productName}
                          </span>
                        ) : item.categoryName ? (
                          <span className="font-medium text-foreground truncate block max-w-[140px]">
                            {item.categoryName}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">All Services</span>
                        )}
                      </TableCell>

                      {/* Audience */}
                      <TableCell className="py-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap",
                            item.userType === "FIRST_USER"
                              ? "bg-info/20 text-info border border-info/30"
                              : "bg-secondary text-muted-foreground"
                          )}
                        >
                          {item.userType === "FIRST_USER" ? "First Order Only" : "All Customers"}
                        </span>
                      </TableCell>

                      {/* Expiration Date */}
                      <TableCell className="py-3">
                        <div className="flex flex-col gap-0.5 text-xs whitespace-nowrap">
                          <span
                            className={cn(
                              "font-medium",
                              isExpired ? "text-destructive line-through" : "text-foreground"
                            )}
                          >
                            {format(new Date(item.expiryDate), "MMM dd, yyyy")}
                          </span>
                          {isExpired && (
                            <span className="text-[10px] text-destructive font-semibold">
                              Expired
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Usage Limit */}
                      <TableCell className="py-3">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {item.limit === 0 ? "Unlimited" : `${item.limit} uses`}
                        </span>
                      </TableCell>

                      {/* Interactive Switch Status */}
                      <TableCell className="py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Switch
                            checked={isActive}
                            disabled={togglingId === item.id}
                            onCheckedChange={() => handleToggleStatus(item.id)}
                            className="data-[state=checked]:bg-green-600 scale-90 sm:scale-100"
                          />
                          <span
                            className={cn(
                              "text-[10px] sm:text-[11px] font-medium min-w-[42px]",
                              isActive ? "text-green-500 font-semibold" : "text-muted-foreground"
                            )}
                          >
                            {isActive ? "Active" : "Disabled"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(item)}
                            title="Edit Offer"
                            className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item.id, item.offerCode)}
                            title="Delete Offer"
                            className="h-7 w-7 sm:h-8 sm:w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Offers;
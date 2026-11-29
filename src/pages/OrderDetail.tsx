import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Package,
  Calendar,
  CreditCard,
  Clock,
  UserCheck,
  XCircle,
  CheckCircle2,
  ShieldCheck,
  Star,
  UserMinus,
  Wrench,
  Tag,
  Hash,
  Receipt,
  Zap,
  AlertTriangle,
  Copy,
} from "lucide-react";
import {
  fetchOrder,
  updateOrderStatus,
  cancelOrder,
  assignTechnician,
  unassignTechnician,
  OrderResponse as Order,
} from "@/api/orders";
import { fetchProfessionals } from "@/api/professionals";
import { ProfessionalSelectorDialog } from "@/components/orders/ProfessionalSelectorDialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/* ─── helpers ─────────────────────────────────────────────── */
const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const fmtDate = (s?: string | null) =>
  s ? new Date(s).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

const copyToClipboard = (text: string, label: string) => {
  navigator.clipboard.writeText(text).then(() => toast.success(`${label} copied`));
};

/* ─── Status stepper config ───────────────────────────────── */
const STEPS = [
  { id: "CREATED",     label: "Created",     icon: Package },
  { id: "ASSIGNED",    label: "Assigned",    icon: UserCheck },
  { id: "IN_PROGRESS", label: "In Progress", icon: Wrench },
  { id: "COMPLETED",   label: "Completed",   icon: CheckCircle2 },
];
const STEP_IDX: Record<string, number> = { CREATED: 0, ASSIGNED: 1, IN_PROGRESS: 2, COMPLETED: 3 };
const isBad = (s: string) => ["CANCELLED", "CANCELLED_BY_USER", "FAILED"].includes(s.toUpperCase());

/* ─── small section card ──────────────────────────────────── */
const Section = ({
  icon: Icon,
  title,
  children,
  className = "",
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("glass-card overflow-hidden", className)}>
    <div className="flex items-center gap-2.5 px-6 py-4 border-b border-border/40">
      <div className="p-1.5 rounded-lg bg-primary/10">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <h3 className="font-semibold text-foreground text-sm tracking-wide">{title}</h3>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

/* ─── info row ────────────────────────────────────────────── */
const InfoRow = ({
  label,
  value,
  copy,
  mono,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  copy?: string;
  mono?: boolean;
  highlight?: boolean;
}) => (
  <div className="flex items-start justify-between gap-4 py-2.5 border-b border-border/30 last:border-0">
    <span className="text-xs text-muted-foreground shrink-0 pt-0.5 w-32">{label}</span>
    <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-end">
      <span
        className={cn(
          "text-sm text-right break-all",
          mono && "font-mono",
          highlight ? "font-bold text-primary" : "font-medium text-foreground"
        )}
      >
        {value}
      </span>
      {copy && (
        <button
          onClick={() => copyToClipboard(copy, label)}
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Copy className="w-3 h-3" />
        </button>
      )}
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════ */

const OrderDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const orderId = parseInt(id || "0");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  /* queries */
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => fetchOrder(orderId),
    enabled: !!orderId,
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ["professionals"],
    queryFn: fetchProfessionals,
  });

  /* mutations */
  const statusMutation = useMutation({
    mutationFn: (s: string) => updateOrderStatus(orderId, s),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success("Order status updated");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to update status"),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => cancelOrder(orderId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success("Order cancelled");
      setCancelOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to cancel order"),
  });

  const assignMutation = useMutation({
    mutationFn: (techId: number) => assignTechnician(orderId, techId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success("Professional assigned!");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to assign"),
  });

  const unassignMutation = useMutation({
    mutationFn: () => unassignTechnician(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success("Professional removed");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to remove"),
  });

  /* ── guards ── */
  if (isLoading)
    return (
      <AdminLayout>
        <LoadingState fullPage />
      </AdminLayout>
    );

  if (!order)
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] gap-4 text-muted-foreground">
          <Package className="w-12 h-12 opacity-30" />
          <p className="font-medium">Order not found</p>
          <Button variant="outline" onClick={() => navigate("/orders")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Orders
          </Button>
        </div>
      </AdminLayout>
    );

  const statusUp = order.status.toUpperCase();
  const isCancelled = isBad(statusUp);
  const canCancel = !isCancelled && statusUp !== "COMPLETED";
  const stepIdx = STEP_IDX[statusUp] ?? -1;
  const progressPct = isCancelled ? 0 : stepIdx === -1 ? 0 : (stepIdx / (STEPS.length - 1)) * 100;
  const assignedProf = professionals.find((p) => p.id === order.technicianId);

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-6xl mx-auto space-y-6"
      >
        {/* ── Top bar ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => navigate("/orders")}
              className="p-2.5 rounded-xl bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-foreground font-mono tracking-tight">
                  #{order.orderId.slice(-10).toUpperCase()}
                </h1>
                <StatusBadge status={order.status.toLowerCase()} />
                {order.applianceBrand && (
                  <Badge variant="outline" className="text-[10px] bg-info/10 text-info border-info/30 uppercase font-semibold">
                    {order.applianceBrand}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Placed {fmtDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canCancel && (
              <Button
                variant="destructive"
                size="sm"
                className="gap-1.5 text-xs h-9"
                onClick={() => setCancelOpen(true)}
                disabled={cancelMutation.isPending}
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel Order
              </Button>
            )}
          </div>
        </div>

        {/* ── Progress stepper ────────────────────────────── */}
        <div className="glass-card p-6">
          {isCancelled ? (
            <div className="flex items-center gap-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="font-bold text-destructive text-sm uppercase tracking-wide">
                  {statusUp === "CANCELLED_BY_USER" ? "Cancelled by Customer" : statusUp === "FAILED" ? "Payment Failed" : "Order Cancelled"}
                </p>
                <p className="text-xs text-destructive/70 mt-0.5">
                  {order.cancellationReason || (statusUp === "FAILED" ? "Transaction failed during processing." : "The order was cancelled.")}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* track */}
              <div className="absolute top-5 left-5 right-5 h-0.5 bg-secondary/50 rounded-full" />
              <div
                className="absolute top-5 left-5 h-0.5 bg-primary rounded-full transition-all duration-700 ease-out"
                style={{ width: `calc(${progressPct}% * ((100% - 40px) / 100%))` }}
              />

              <div className="relative flex justify-between">
                {STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const done = stepIdx >= idx;
                  const active = stepIdx === idx;
                  return (
                    <div key={step.id} className="flex flex-col items-center gap-2">
                      <motion.div
                        animate={active ? { scale: [1, 1.12, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 z-10",
                          done
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                            : "bg-secondary text-muted-foreground/50",
                          active && "ring-4 ring-primary/20"
                        )}
                      >
                        <Icon className="w-4.5 h-4.5 w-5 h-5" />
                      </motion.div>
                      <span className={cn("text-[10px] font-bold uppercase tracking-widest", done ? "text-primary" : "text-muted-foreground/50")}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Main grid ───────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT: 2 cols */}
          <div className="lg:col-span-2 space-y-6">

            {/* Customer */}
            <Section icon={User} title="Customer Information">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                  {order.serviceAddress.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{order.serviceAddress.fullName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{order.customerId}</p>
                </div>
              </div>
              <div className="space-y-0 rounded-xl bg-secondary/20 px-4 overflow-hidden">
                <InfoRow
                  label="Phone"
                  value={
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-muted-foreground" />
                      {order.serviceAddress.phone}
                    </span>
                  }
                  copy={order.serviceAddress.phone}
                />
                <InfoRow
                  label="Address"
                  value={
                    <span className="flex items-start gap-1.5">
                      <MapPin className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                      <span>{order.serviceAddress.addressLine1}, {order.serviceAddress.city}, {order.serviceAddress.state} — {order.serviceAddress.postalCode}</span>
                    </span>
                  }
                />
              </div>
            </Section>

            {/* Service Details */}
            <Section icon={Package} title="Service Details">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
                <div className="p-3.5 rounded-xl bg-secondary/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Service</p>
                  <p className="font-semibold text-foreground text-sm leading-tight">{order.productTitle}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-secondary/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Brand / Model</p>
                  <p className="font-medium text-foreground text-sm">
                    {order.applianceBrand || "—"} {order.applianceModel && `· ${order.applianceModel}`}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-secondary/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Product ID</p>
                  <p className="font-mono text-sm text-foreground">{order.productId}</p>
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="rounded-2xl bg-secondary/20 border border-border/40 overflow-hidden">
                <div className="px-5 py-3 border-b border-border/30 flex items-center gap-2">
                  <Receipt className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pricing Breakdown</span>
                </div>
                <div className="px-5">
                  <InfoRow label="Base Price" value={fmt(order.price)} />
                  <InfoRow label="Tax" value={fmt(order.tax)} />
                  {order.discount != null && order.discount > 0 && (
                    <InfoRow
                      label={order.offerCode ? `Discount (${order.offerCode})` : "Discount"}
                      value={<span className="text-success">−{fmt(order.discount)}</span>}
                    />
                  )}
                  <div className="flex items-center justify-between py-4 border-t border-border/40 mt-1">
                    <span className="font-semibold text-foreground">Total Payable</span>
                    <span className="text-2xl font-black text-primary">{fmt(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </Section>

            {/* Schedule & Transaction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Schedule */}
              <Section icon={Clock} title="Schedule">
                <div className="space-y-0 rounded-xl bg-secondary/20 px-4 overflow-hidden">
                  <InfoRow label="Scheduled At" value={order.scheduledAt || "Not scheduled"} />
                  <InfoRow label="Completed At" value={fmtDate(order.completedAt)} />
                  <InfoRow label="Last Updated" value={fmtDate(order.updatedAt)} />
                </div>
              </Section>

              {/* Payment */}
              <Section icon={CreditCard} title="Payment">
                <div className="space-y-0 rounded-xl bg-secondary/20 px-4 overflow-hidden">
                  <InfoRow
                    label="Status"
                    value={<StatusBadge status={order.paymentStatus.toLowerCase()} />}
                  />
                  <InfoRow label="Mode" value={order.paymentMode || "Not specified"} />
                  <InfoRow label="Amount" value={fmt(order.totalAmount)} highlight />
                </div>

                <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Zap className="w-3.5 h-3.5 text-primary" />
                    Net Received
                  </div>
                  <span className="text-xl font-black text-primary">{fmt(order.totalAmount)}</span>
                </div>
              </Section>
            </div>

            {/* Order IDs */}
            <Section icon={Hash} title="Order Reference">
              <div className="space-y-0 rounded-xl bg-secondary/20 px-4 overflow-hidden">
                <InfoRow
                  label="Business Order ID"
                  value={`#${order.orderId}`}
                  copy={order.orderId}
                  mono
                />
                <InfoRow
                  label="Internal ID"
                  value={order.id.toString()}
                  copy={order.id.toString()}
                  mono
                />
                {order.offerId && (
                  <InfoRow label="Offer ID" value={order.offerId.toString()} mono />
                )}
                {order.offerCode && (
                  <InfoRow label="Offer Code" value={
                    <Badge variant="outline" className="text-[10px] bg-success/10 text-success border-success/30 font-mono">
                      {order.offerCode}
                    </Badge>
                  } />
                )}
              </div>
            </Section>
          </div>

          {/* RIGHT sidebar */}
          <div className="space-y-6">

            {/* Professional Assignment */}
            <div className="glass-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-6 py-4 border-b border-border/40">
                <div className="p-1.5 rounded-lg bg-primary/10">
                  <UserCheck className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground text-sm tracking-wide flex-1">Assigned Professional</h3>
                {order.technicianId && (
                  <Badge variant="outline" className="text-[9px] bg-success/10 text-success border-success/30 uppercase font-black">
                    Active
                  </Badge>
                )}
              </div>

              <div className="p-6">
                {order.technicianId ? (
                  <div className="space-y-5">
                    {/* Avatar + name */}
                    <div className="flex items-center gap-3">
                      <Avatar className="w-14 h-14 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                        <AvatarImage src={order.technicianPhoto || assignedProf?.photo} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                          {(order.technicianName || "T").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-bold text-foreground leading-tight truncate">
                          {order.technicianName || assignedProf?.name || `Tech #${order.technicianId}`}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-0.5 text-xs font-bold text-amber-500">
                            <Star className="w-3 h-3 fill-current" />
                            {(assignedProf?.rating ?? 5.0).toFixed(1)}
                          </div>
                          <span className="text-muted-foreground text-xs">·</span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ShieldCheck className="w-3 h-3 text-primary" />
                            Verified
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact info */}
                    <div className="space-y-0 rounded-xl bg-secondary/20 px-4 overflow-hidden">
                      <InfoRow
                        label="Mobile"
                        value={
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-muted-foreground" />
                            {order.technicianPhone || assignedProf?.mobile || "—"}
                          </span>
                        }
                        copy={order.technicianPhone || assignedProf?.mobile}
                      />
                      <InfoRow label="Technician ID" value={`#${order.technicianId}`} mono />
                    </div>

                    {/* Expertise tags */}
                    {assignedProf?.expertise && assignedProf.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {assignedProf.expertise.slice(0, 4).map((exp, i) => (
                          <Badge key={i} variant="outline" className="text-[9px] bg-primary/5 text-primary/80 border-primary/20 py-0 h-5">
                            {exp}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm("Remove this professional from the order?")) unassignMutation.mutate();
                        }}
                        disabled={unassignMutation.isPending}
                        className="w-full h-9 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 gap-1.5"
                      >
                        <UserMinus className="w-3.5 h-3.5" /> Remove Professional
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-4 rounded-xl bg-secondary/20 border border-dashed border-border/50">
                    <div className="w-14 h-14 rounded-full bg-secondary/60 flex items-center justify-center text-muted-foreground/40 ring-8 ring-secondary/10">
                      <UserCheck className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground text-sm">No Professional Assigned</p>
                      <p className="text-xs text-muted-foreground leading-relaxed max-w-[180px]">
                        Assign a verified professional to begin this service.
                      </p>
                    </div>
                    <ProfessionalSelectorDialog
                      professionals={professionals}
                      onSelect={(techId) => assignMutation.mutate(techId)}
                      trigger={
                        <Button size="sm" className="btn-gradient h-9 px-6 text-xs shadow-md gap-1.5">
                          <UserCheck className="w-3.5 h-3.5" /> Assign Professional
                        </Button>
                      }
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Order Timeline */}
            <Section icon={Calendar} title="Order Timeline">
              <div className="relative pl-5 space-y-5">
                {/* vertical line */}
                <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border/50" />

                {[
                  {
                    dot: "bg-success",
                    label: "Order Placed",
                    sub: fmtDate(order.createdAt),
                    done: true,
                  },
                  {
                    dot: order.technicianId ? "bg-primary" : "bg-muted",
                    label: "Professional Assigned",
                    sub: order.technicianId ? (order.technicianName || `Tech #${order.technicianId}`) : "Pending",
                    done: !!order.technicianId,
                  },
                  {
                    dot: statusUp === "IN_PROGRESS" || statusUp === "COMPLETED" ? "bg-amber-500" : "bg-muted",
                    label: "Service In Progress",
                    sub: statusUp === "IN_PROGRESS" ? "Currently ongoing" : statusUp === "COMPLETED" ? "Done" : "Pending",
                    done: statusUp === "IN_PROGRESS" || statusUp === "COMPLETED",
                  },
                  {
                    dot: statusUp === "COMPLETED" ? "bg-success" : isCancelled ? "bg-destructive" : "bg-muted",
                    label: statusUp === "COMPLETED" ? "Service Completed" : isCancelled ? order.status : "Service Completion",
                    sub: statusUp === "COMPLETED" ? fmtDate(order.completedAt) : isCancelled ? (order.cancellationReason || "—") : "Pending",
                    done: statusUp === "COMPLETED" || isCancelled,
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn("w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 ring-2 ring-background", item.dot)} />
                    <div className="min-w-0">
                      <p className={cn("text-sm font-semibold leading-tight", item.done ? "text-foreground" : "text-muted-foreground/60")}>
                        {item.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>


          </div>
        </div>
      </motion.div>

      {/* ── Cancel Dialog ───────────────────────────────── */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 rounded-full bg-destructive/15 flex items-center justify-center">
                <AlertTriangle className="w-4.5 h-4.5 w-5 h-5 text-destructive" />
              </div>
              <DialogTitle className="text-foreground">Cancel Order</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground text-sm">
              Provide a reason for cancellation. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <Textarea
              placeholder="Enter cancellation reason (optional)..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="bg-secondary/40 border-border resize-none min-h-[100px]"
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-10"
                onClick={() => setCancelOpen(false)}
              >
                Keep Order
              </Button>
              <Button
                variant="destructive"
                className="flex-1 h-10"
                onClick={() => cancelMutation.mutate(cancelReason)}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default OrderDetail;

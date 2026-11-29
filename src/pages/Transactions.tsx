import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  DollarSign,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Copy,
  Check,
  Eye,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { fetchPayments, PaymentTransaction } from "@/api/payments";

const Transactions = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "completed" | "pending" | "debit" | "failed">("ALL");
  const [selectedTxn, setSelectedTxn] = useState<PaymentTransaction | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    data: transactions = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ["payments-transactions"],
    queryFn: fetchPayments,
  });

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "Copied!", description: `"${text}" copied to clipboard` });
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.method.toLowerCase().includes(q) ||
        (t.serviceTitle && t.serviceTitle.toLowerCase().includes(q)) ||
        (t.bankReference && t.bankReference.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (statusFilter === "ALL") return true;
      if (statusFilter === "debit") return t.type === "debit";
      return t.status === statusFilter && t.type === "credit";
    });
  }, [transactions, searchQuery, statusFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalRevenue = transactions
      .filter((t) => t.type === "credit" && t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0);

    const pendingAmount = transactions
      .filter((t) => t.status === "pending")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebits = transactions
      .filter((t) => t.type === "debit")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalCount = transactions.length;

    return { totalRevenue, pendingAmount, totalDebits, totalCount };
  }, [transactions]);

  return (
    <AdminLayout>
      <div className="w-full space-y-4 sm:space-y-6">
        {/* Top Header */}
        <PageHeader
          title="Payments & Transactions"
          description="Track incoming customer service payments, online transactions, and payouts"
          action={{
            label: isRefetching ? "Refreshing..." : "Refresh Payments",
            onClick: () => refetch(),
            icon: RefreshCw,
          }}
        />

        {/* Stats Grid (2 cols on phone, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Collected Revenue
              </p>
              <h3 className="text-lg sm:text-2xl font-bold text-green-500 mt-0.5 sm:mt-1 truncate">
                ₹{metrics.totalRevenue.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-green-500/10 text-green-500 shrink-0 ml-2">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Pending Settlements
              </p>
              <h3 className="text-lg sm:text-2xl font-bold text-amber-500 mt-0.5 sm:mt-1 truncate">
                ₹{metrics.pendingAmount.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-amber-500/10 text-amber-500 shrink-0 ml-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Partner Payouts
              </p>
              <h3 className="text-lg sm:text-2xl font-bold text-primary mt-0.5 sm:mt-1 truncate">
                ₹{metrics.totalDebits.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-primary/10 text-primary shrink-0 ml-2">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="glass-card p-3 sm:p-4 rounded-xl flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase font-medium tracking-wider truncate">
                Total Transactions
              </p>
              <h3 className="text-lg sm:text-2xl font-bold text-foreground mt-0.5 sm:mt-1">
                {metrics.totalCount}
              </h3>
            </div>
            <div className="p-2 sm:p-3 rounded-lg bg-secondary text-muted-foreground shrink-0 ml-2">
              <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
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
              placeholder="Search ID, order, or customer..."
              className="pl-9 bg-secondary/40 border-border/50 text-xs sm:text-sm h-9 sm:h-10 w-full"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <Button
              variant={statusFilter === "ALL" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("ALL")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3 whitespace-nowrap"
            >
              All ({transactions.length})
            </Button>
            <Button
              variant={statusFilter === "completed" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("completed")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3 whitespace-nowrap"
            >
              Paid
            </Button>
            <Button
              variant={statusFilter === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("pending")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3 whitespace-nowrap"
            >
              Pending
            </Button>
            <Button
              variant={statusFilter === "debit" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("debit")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3 whitespace-nowrap"
            >
              Payouts
            </Button>
            <Button
              variant={statusFilter === "failed" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("failed")}
              className="text-xs h-8 sm:h-9 flex-1 sm:flex-none px-3 whitespace-nowrap"
            >
              Failed
            </Button>
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <LoadingState fullPage />
        ) : filteredTransactions.length === 0 ? (
          <div className="glass-card p-8 sm:p-12 text-center rounded-xl space-y-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground">No Transactions Found</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {searchQuery || statusFilter !== "ALL"
                  ? "Try adjusting your search query or filter"
                  : "No payment records available yet."}
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto rounded-xl border border-border/50 w-full">
            <Table className="min-w-[760px] w-full">
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Transaction ID</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Order Reference</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Customer / Target</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Type</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Amount</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Method</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Status</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs whitespace-nowrap">Date & Time</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs text-right whitespace-nowrap">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((item, index) => {
                  const isCredit = item.type === "credit";

                  return (
                    <motion.tr
                      key={item.id + index}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className="table-row-hover border-border/30 cursor-pointer"
                      onClick={() => setSelectedTxn(item)}
                    >
                      {/* Transaction ID */}
                      <TableCell className="py-3 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-foreground truncate max-w-[120px]">
                            {item.id}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyText(item.id, item.id);
                            }}
                            title="Copy ID"
                            className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3 h-3 text-green-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </TableCell>

                      {/* Order Reference */}
                      <TableCell className="py-3 text-xs">
                        <span className="font-mono text-muted-foreground font-medium">
                          {item.orderId}
                        </span>
                      </TableCell>

                      {/* Customer / Service */}
                      <TableCell className="py-3 text-xs">
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground truncate max-w-[150px]">
                            {item.customerName}
                          </span>
                          {item.serviceTitle && (
                            <span className="text-[11px] text-muted-foreground truncate max-w-[150px]">
                              {item.serviceTitle}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell className="py-3">
                        <div
                          className={cn(
                            "inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md",
                            isCredit
                              ? "bg-green-500/10 text-green-500 border border-green-500/20"
                              : "bg-red-500/10 text-red-400 border border-red-500/20"
                          )}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-3 h-3" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3" />
                          )}
                          <span className="capitalize">{item.type}</span>
                        </div>
                      </TableCell>

                      {/* Amount */}
                      <TableCell className="py-3">
                        <span
                          className={cn(
                            "font-bold text-xs sm:text-sm whitespace-nowrap",
                            isCredit ? "text-green-500" : "text-red-400"
                          )}
                        >
                          {isCredit ? "+" : "-"}₹{item.amount.toLocaleString("en-IN")}
                        </span>
                      </TableCell>

                      {/* Payment Method */}
                      <TableCell className="py-3 text-xs">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <CreditCard className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[110px]">{item.method}</span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3">
                        <StatusBadge
                          status={
                            item.status === "failed"
                              ? "inactive"
                              : item.status === "pending"
                              ? "pending"
                              : "completed"
                          }
                          label={
                            item.status === "completed"
                              ? "Paid"
                              : item.status === "pending"
                              ? "Pending"
                              : "Failed"
                          }
                        />
                      </TableCell>

                      {/* Date */}
                      <TableCell className="py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {item.date ? format(new Date(item.date), "MMM dd, yyyy · hh:mm a") : "—"}
                      </TableCell>

                      {/* Action */}
                      <TableCell className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTxn(item);
                          }}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Transaction Details Modal */}
        <Dialog open={Boolean(selectedTxn)} onOpenChange={(open) => !open && setSelectedTxn(null)}>
          <DialogContent className="max-w-md w-full glass-card border border-border/50 p-5 rounded-2xl">
            <DialogHeader className="pb-3 border-b border-border/30">
              <DialogTitle className="text-base font-bold flex items-center justify-between">
                <span>Transaction Details</span>
                {selectedTxn && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs font-semibold uppercase",
                      selectedTxn.status === "completed"
                        ? "border-green-500 text-green-500"
                        : selectedTxn.status === "pending"
                        ? "border-amber-500 text-amber-500"
                        : "border-red-500 text-red-500"
                    )}
                  >
                    {selectedTxn.status}
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>

            {selectedTxn && (
              <div className="space-y-4 pt-2 text-xs">
                {/* Amount Header Banner */}
                <div className="p-4 rounded-xl bg-secondary/40 border border-border/30 text-center">
                  <p className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                    {selectedTxn.type === "credit" ? "Total Payment Received" : "Total Payout Disbursed"}
                  </p>
                  <h2
                    className={cn(
                      "text-2xl font-black mt-1",
                      selectedTxn.type === "credit" ? "text-green-500" : "text-red-400"
                    )}
                  >
                    {selectedTxn.type === "credit" ? "+" : "-"}₹
                    {selectedTxn.amount.toLocaleString("en-IN")}
                  </h2>
                  <p className="text-muted-foreground mt-1 text-[11px]">
                    Via {selectedTxn.method}
                  </p>
                </div>

                {/* Details Breakdown */}
                <div className="space-y-2 border-t border-border/20 pt-3">
                  <div className="flex justify-between py-1 border-b border-border/10">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="font-mono font-semibold text-foreground">
                      {selectedTxn.id}
                    </span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-border/10">
                    <span className="text-muted-foreground">Order ID</span>
                    <span className="font-mono font-semibold text-foreground">
                      {selectedTxn.orderId}
                    </span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-border/10">
                    <span className="text-muted-foreground">Customer / Partner</span>
                    <span className="font-medium text-foreground">
                      {selectedTxn.customerName}
                    </span>
                  </div>

                  {selectedTxn.customerPhone && (
                    <div className="flex justify-between py-1 border-b border-border/10">
                      <span className="text-muted-foreground">Contact Phone</span>
                      <span className="font-medium text-foreground">
                        {selectedTxn.customerPhone}
                      </span>
                    </div>
                  )}

                  {selectedTxn.serviceTitle && (
                    <div className="flex justify-between py-1 border-b border-border/10">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium text-foreground">
                        {selectedTxn.serviceTitle}
                      </span>
                    </div>
                  )}

                  {selectedTxn.bankReference && (
                    <div className="flex justify-between py-1 border-b border-border/10">
                      <span className="text-muted-foreground">Reference / Account</span>
                      <span className="font-mono text-muted-foreground">
                        {selectedTxn.bankReference}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between py-1 border-b border-border/10">
                    <span className="text-muted-foreground">Timestamp</span>
                    <span className="font-medium text-foreground">
                      {selectedTxn.date ? format(new Date(selectedTxn.date), "PPP · p") : "—"}
                    </span>
                  </div>

                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Payment Flow</span>
                    <span className="font-semibold capitalize text-foreground">
                      {selectedTxn.type === "credit" ? "Inbound (Customer to FIXITO)" : "Outbound Payout"}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedTxn(null)}
                    className="w-full text-xs h-9"
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Transactions;

import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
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
import {
  User,
  Package,
  Calendar,
  ChevronRight,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { fetchAllOrders, updateOrderStatus, OrderResponse } from "@/api/orders";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Orders Page



const Orders = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading, error, refetch } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchAllOrders,
  });

  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: string }) =>
      updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update status");
    }
  });



  if (isLoading) {
    return (
      <AdminLayout>
        <PageHeader title="Orders" description="View and manage customer orders" />
        <LoadingState
          message="Loading Orders"
          description="Fetching your latest orders and customer details..."
        />
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <PageHeader title="Orders" description="View and manage customer orders" />
        <div className="glass-card p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-destructive" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">Failed to load orders</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            {(error as Error).message || "An unexpected error occurred while fetching orders."}
          </p>
          <button 
            onClick={() => refetch()}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all font-medium"
          >
            Retry Connection
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader title="Orders" description="View and manage customer orders" />

      <div className="glass-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-muted-foreground font-semibold">Order</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Customer</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Service</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Amount</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Payment</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Order Status</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order, index) => (
              <motion.tr
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="table-row-hover border-border/30 cursor-pointer"
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground">#{order.orderId}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{order.serviceAddress.fullName}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-foreground">{order.productTitle}</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium bg-info/20 text-info`}>
                      {order.applianceBrand || "Service"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-foreground">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                </TableCell>

                <TableCell onClick={(e) => e.stopPropagation()}>
                  <StatusBadge status={order.paymentStatus} />
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-right">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
};

export default Orders;

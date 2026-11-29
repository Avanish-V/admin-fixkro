import { apiClient } from "./apiClient";
import { fetchAllOrders, OrderResponse } from "./orders";
import { fetchAllWithdrawals, WithdrawalRequest } from "./wallet";

export interface PaymentTransaction {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  type: "credit" | "debit";
  amount: number;
  currency: string;
  method: string;
  status: "completed" | "pending" | "failed" | "refunded";
  rawStatus: string;
  cfPaymentId?: string;
  cfOrderId?: string;
  bankReference?: string;
  paymentMessage?: string;
  serviceTitle?: string;
  date: string;
}

export interface PaymentStats {
  totalRevenue: number;
  pendingAmount: number;
  totalTransactions: number;
  totalCredits: number;
  totalDebits: number;
}

const mapPaymentStatus = (status: string): "completed" | "pending" | "failed" | "refunded" => {
  const upper = (status || "").toUpperCase();
  if (upper === "SUCCESS" || upper === "PAID" || upper === "COMPLETED" || upper === "APPROVED") {
    return "completed";
  }
  if (upper === "PENDING" || upper === "ACTIVE" || upper === "IN_PROGRESS") {
    return "pending";
  }
  if (upper === "REFUNDED" || upper === "PARTIAL") {
    return "refunded";
  }
  return "failed";
};

export const fetchPayments = async (): Promise<PaymentTransaction[]> => {
  let directPayments: PaymentTransaction[] = [];

  // 1. Try to fetch from dedicated payments endpoint
  try {
    const { ok, data } = await apiClient.get("/payment/all");
    if (ok && data?.success && Array.isArray(data.data) && data.data.length > 0) {
      directPayments = data.data.map((item: any) => ({
        id: item.cfPaymentId || `TXN-${item.id || item.orderId?.slice(-6) || "PAY"}`,
        orderId: item.orderId || "N/A",
        customerName: item.customerName || "Customer",
        customerPhone: item.customerPhone,
        customerEmail: item.customerEmail,
        type: "credit" as const,
        amount: Number(item.amount) || 0,
        currency: item.currency || "INR",
        method: item.paymentMode || "UPI",
        status: mapPaymentStatus(item.paymentStatus),
        rawStatus: item.paymentStatus || "PENDING",
        cfPaymentId: item.cfPaymentId,
        cfOrderId: item.cfOrderId,
        bankReference: item.bankReference,
        paymentMessage: item.paymentMessage,
        date: item.paymentTime || item.createdAt || new Date().toISOString(),
      }));
      return directPayments;
    }
  } catch {
    // If dedicated /payment/all endpoint is not yet live, fall through to orders & withdrawals
  }

  // 2. Fetch live payments from customer orders & partner withdrawals
  try {
    const [orders, withdrawals] = await Promise.all([
      fetchAllOrders().catch(() => [] as OrderResponse[]),
      fetchAllWithdrawals().catch(() => [] as WithdrawalRequest[]),
    ]);

    const orderTransactions: PaymentTransaction[] = orders.map((order) => {
      const orderPaymentStatus = (order.paymentStatus || order.status || "PENDING").toUpperCase();
      const status = mapPaymentStatus(orderPaymentStatus);

      return {
        id: `TXN-${order.orderId?.slice(-8) || order.id}`,
        orderId: order.orderId ? `#${order.orderId.slice(-8).toUpperCase()}` : `#${order.id}`,
        customerName: order.serviceAddress?.fullName || `Customer #${order.customerId?.slice(-4) || ""}`,
        customerPhone: order.serviceAddress?.phone,
        type: "credit",
        amount: Number(order.totalAmount) || 0,
        currency: "INR",
        method: order.paymentMode || "Online (UPI / Card)",
        status,
        rawStatus: orderPaymentStatus,
        serviceTitle: order.productTitle,
        date: order.createdAt || new Date().toISOString(),
      };
    });

    const withdrawalTransactions: PaymentTransaction[] = withdrawals.map((w) => ({
      id: `WTH-${w.id?.slice(-8) || "PAYOUT"}`,
      orderId: `Payout #${w.technicianId?.slice(-6) || ""}`,
      customerName: `Technician Payout`,
      type: "debit",
      amount: Number(w.amount) || 0,
      currency: "INR",
      method: "Bank Transfer",
      status: mapPaymentStatus(w.status),
      rawStatus: w.status,
      bankReference: w.bankAccountId,
      paymentMessage: w.remarks,
      date: w.createdAt || new Date().toISOString(),
    }));

    // Merge and sort newest first
    const allTransactions = [...orderTransactions, ...withdrawalTransactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return allTransactions;
  } catch (error) {
    throw new Error("Failed to load payment transactions");
  }
};

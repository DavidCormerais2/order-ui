export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED";

export interface Order {
  id: number;
  customerName: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

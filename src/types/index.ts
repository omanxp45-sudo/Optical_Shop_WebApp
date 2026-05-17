export interface Patient {
  id: number;
  name: string;
  phone: string;
  email: string;
  dob: string;
  address: string;
  notes: string;
  createdAt: string;
}

export interface Prescription {
  id: number;
  patientId: number;
  patientName?: string;
  date: string;
  odSphere: number | null;
  odCylinder: number | null;
  odAxis: number | null;
  odAdd: number | null;
  odVa: string;
  osSphere: number | null;
  osCylinder: number | null;
  osAxis: number | null;
  osAdd: number | null;
  osVa: string;
  pd: number | null;
  notes: string;
  createdAt: string;
}

export type ItemCategory = 'frame' | 'lens' | 'contact_lens' | 'accessory';

export interface InventoryItem {
  id: number;
  name: string;
  category: ItemCategory;
  brand: string;
  sku: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  description: string;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'processing' | 'ready' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  orderId: number;
  inventoryId: number;
  itemName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  patientId: number;
  patientName?: string;
  prescriptionId: number | null;
  totalAmount: number;
  paidAmount: number;
  status: OrderStatus;
  notes: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Summary {
  totalPatients: number;
  todaysOrders: number;
  monthRevenue: number;
  lowStock: number;
  outOfStock: number;
  totalRevenue: number;
  pendingPayment: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface TopProduct {
  name: string;
  revenue: number;
  quantity: number;
}

export interface InventoryStatusRow {
  category: string;
  totalItems: number;
  totalValue: number;
  lowStock: number;
}

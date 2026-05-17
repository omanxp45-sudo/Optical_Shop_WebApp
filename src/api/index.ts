import axios from 'axios';
import type { Patient, Prescription, InventoryItem, Order, Summary, RevenueDataPoint, StatusCount, TopProduct, InventoryStatusRow } from '../types';

const api = axios.create({ baseURL: '/api' });

// Patients
export const getPatients = () => api.get<Patient[]>('/patients').then(r => r.data);
export const getPatient = (id: number) => api.get<Patient>(`/patients/${id}`).then(r => r.data);
export const createPatient = (data: Partial<Patient>) => api.post<Patient>('/patients', data).then(r => r.data);
export const updatePatient = (id: number, data: Partial<Patient>) => api.put<Patient>(`/patients/${id}`, data).then(r => r.data);
export const deletePatient = (id: number) => api.delete(`/patients/${id}`).then(r => r.data);

// Prescriptions
export const getPrescriptions = () => api.get<Prescription[]>('/prescriptions').then(r => r.data);
export const getPrescription = (id: number) => api.get<Prescription>(`/prescriptions/${id}`).then(r => r.data);
export const getPrescriptionsByPatient = (patientId: number) => api.get<Prescription[]>(`/prescriptions/patient/${patientId}`).then(r => r.data);
export const createPrescription = (data: Partial<Prescription>) => api.post<Prescription>('/prescriptions', data).then(r => r.data);
export const updatePrescription = (id: number, data: Partial<Prescription>) => api.put<Prescription>(`/prescriptions/${id}`, data).then(r => r.data);
export const deletePrescription = (id: number) => api.delete(`/prescriptions/${id}`).then(r => r.data);

// Inventory
export const getInventory = () => api.get<InventoryItem[]>('/inventory').then(r => r.data);
export const createInventoryItem = (data: Partial<InventoryItem>) => api.post<InventoryItem>('/inventory', data).then(r => r.data);
export const updateInventoryItem = (id: number, data: Partial<InventoryItem>) => api.put<InventoryItem>(`/inventory/${id}`, data).then(r => r.data);
export const deleteInventoryItem = (id: number) => api.delete(`/inventory/${id}`).then(r => r.data);

// Orders
export const getOrders = () => api.get<Order[]>('/orders').then(r => r.data);
export const getOrder = (id: number) => api.get<Order>(`/orders/${id}`).then(r => r.data);
export const createOrder = (data: { patientId: number; prescriptionId?: number | null; totalAmount: number; paidAmount: number; status: string; notes: string; items: { inventoryId: number; quantity: number; unitPrice: number; totalPrice: number }[] }) => api.post<Order>('/orders', data).then(r => r.data);
export const updateOrderStatus = (id: number, status: string, paidAmount?: number) => api.patch<Order>(`/orders/${id}/status`, { status, paidAmount }).then(r => r.data);
export const deleteOrder = (id: number) => api.delete(`/orders/${id}`).then(r => r.data);

// Reports
export const getSummary = () => api.get<Summary>('/reports/summary').then(r => r.data);
export const getRevenue = (period = 'daily', days = 30) => api.get<RevenueDataPoint[]>(`/reports/revenue?period=${period}&days=${days}`).then(r => r.data);
export const getOrdersByStatus = () => api.get<StatusCount[]>('/reports/orders-by-status').then(r => r.data);
export const getTopProducts = () => api.get<TopProduct[]>('/reports/top-products').then(r => r.data);
export const getInventoryStatus = () => api.get<InventoryStatusRow[]>('/reports/inventory-status').then(r => r.data);
export const getRecentOrders = () => api.get<Order[]>('/reports/recent-orders').then(r => r.data);

// Settings
export interface ShopSettings {
  shopName: string; shopArabicName: string; tagline: string; taglineAr: string;
  phone: string; email: string; address: string; addressAr: string;
  vatNumber: string; crNumber: string; website: string;
}
export const getSettings = () => api.get<ShopSettings>('/settings').then(r => r.data);
export const updateSettings = (data: Partial<ShopSettings>) => api.put<ShopSettings>('/settings', data).then(r => r.data);

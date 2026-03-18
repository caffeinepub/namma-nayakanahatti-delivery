import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SupportTicket {
    id: bigint;
    status: TicketStatus;
    subject: string;
    createdAt: bigint;
    description: string;
    orderId?: bigint;
    updatedAt: bigint;
    customerId: Principal;
}
export interface UserProfile {
    vehicleType?: string;
    name: string;
    isAvailable: boolean;
    email: string;
    earnings: number;
    address: string;
    phone: string;
}
export interface User {
    id: Principal;
    vehicleType?: string;
    name: string;
    role?: UserRole;
    isAvailable: boolean;
    email: string;
    earnings: number;
    address: string;
    phone: string;
}
export interface OrderItem {
    productId: bigint;
    quantity: bigint;
    price: number;
}
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface Order {
    id: bigint;
    status: OrderStatus;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    assignedAgent?: Principal;
    createdAt: bigint;
    updatedAt: bigint;
    totalAmount: number;
    customerId: Principal;
    items: Array<OrderItem>;
}
export interface Product {
    id: bigint;
    stockQuantity: bigint;
    name: string;
    isAvailable: boolean;
    description: string;
    imageUrl: string;
    category: CategoryType;
    price: number;
}
export enum CategoryType {
    hotMeals = "hotMeals",
    groceries = "groceries",
    templeKits = "templeKits",
    medicines = "medicines"
}
export enum OrderStatus {
    cancelled = "cancelled",
    pending = "pending",
    assignedAgent = "assignedAgent",
    inTransit = "inTransit",
    pickedUp = "pickedUp",
    delivered = "delivered",
    confirmed = "confirmed"
}
export enum PaymentMethod {
    upi = "upi",
    card = "card",
    cash = "cash"
}
export enum TicketStatus {
    resolved = "resolved",
    open = "open",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(name: string, description: string, category: CategoryType, price: number, stockQuantity: bigint, imageUrl: string): Promise<void>;
    assignAgentToOrder(orderId: bigint, agentId: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteProduct(productId: bigint): Promise<void>;
    getAgentOrders(): Promise<Array<Order>>;
    getAgentStats(agentId: Principal): Promise<{
        totalEarnings: number;
        deliveriesCompleted: bigint;
    }>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSupportTickets(): Promise<Array<SupportTicket>>;
    getAnalytics(): Promise<{
        totalOrders: bigint;
        ordersByCategory: Array<[CategoryType, bigint]>;
        totalRevenue: number;
    }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyOrders(): Promise<Array<Order>>;
    getMySupportTickets(): Promise<Array<SupportTicket>>;
    getOrder(orderId: bigint): Promise<Order>;
    getProduct(productId: bigint): Promise<Product>;
    getSupportTicket(ticketId: bigint): Promise<SupportTicket>;
    getUser(userId: Principal): Promise<User>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(items: Array<CartItem>, deliveryAddress: string, paymentMethod: PaymentMethod): Promise<bigint>;
    registerUser(name: string, phone: string, email: string, address: string, role: UserRole | null, vehicleType: string | null): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitSupportTicket(subject: string, description: string, orderId: bigint | null): Promise<bigint>;
    updateAgentAvailability(agentId: Principal, isAvailable: boolean): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
    updateProduct(productId: bigint, name: string, description: string, category: CategoryType, price: number, stockQuantity: bigint, isAvailable: boolean, imageUrl: string): Promise<void>;
    updateProductStock(productId: bigint, quantity: bigint): Promise<void>;
    updateTicketStatus(ticketId: bigint, status: TicketStatus): Promise<void>;
}

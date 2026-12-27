import PaymentCheckout from "./payment-checkout";
import { CustomerAccess } from "@/components/auth/customer-auth";

export default async function PaymentsPage({ searchParams }) {
  const params = await searchParams;

  return <CustomerAccess service="KHQR payment"><PaymentCheckout service={params.service || ""} reference={params.reference || ""} /></CustomerAccess>;
}

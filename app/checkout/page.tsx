import type { Metadata } from "next";
import { getStore } from "@/lib/nile/catalogue";
import { CheckoutHelp } from "@/components/checkout-help";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const store = await getStore().catch(() => null);
  const payment = store?.paymentMethods;
  const enabledMethods = [
    (payment?.bankTransfer ?? payment?.payable?.bankTransfer) && "bank transfer",
    (payment?.paymentOnDelivery ?? payment?.payable?.cashOnDelivery) && "cash on delivery",
  ].filter(Boolean);
  const hasGateway = Boolean(payment?.connectedGateways?.length);
  const shipping = store?.settings?.shipping;
  const zoneCount = shipping?.zones?.length ?? 0;

  return <main><section className="section checkout-section">
    <p className="eyebrow">A FEW DETAILS BEFORE WE SEND IT YOUR WAY</p>
    <h1 className="search-title">Your order, <em>with care.</em></h1>
    <div className="checkout-notice">
      <h2>Let’s confirm delivery details together.</h2>
      <p>{store
        ? `Live Nile settings show shipping fees ${shipping?.feeActive ? "enabled" : "disabled"} and ${zoneCount} delivery zones. We won’t estimate a total or create an incomplete order. We’ll confirm your address, delivery option, and final amount with you.`
        : "Delivery options and fees could not be verified. We won’t estimate a total or create an incomplete order. We’ll confirm your address, delivery option, and final amount with you."}</p>
      <p className="payment-readiness">{enabledMethods.length
        ? `Nile currently marks ${enabledMethods.join(" and ")} as available${hasGateway ? ", with an online payment gateway connected." : ". No online payment gateway is connected."}`
        : hasGateway
          ? "A Nile online payment gateway is connected. We’ll confirm the applicable method for your order."
          : "Payment options could not be verified. We’ll confirm the available method with you."}</p>
      <CheckoutHelp />
    </div>
  </section></main>;
}

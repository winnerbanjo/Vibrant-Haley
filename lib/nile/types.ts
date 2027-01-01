export type NileProduct = {
  id: string;
  slug: string;
  name: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  image?: string;
  images: string[];
  category?: string;
  available?: boolean;
  variants: NileVariant[];
  createdAt?: string;
};
export type NileVariant = { id: string; name: string; price?: number; available: boolean; image?: string };

export type NileCategory = { id: string; slug: string; name: string; image?: string };
export type NileStore = {
  id?: string;
  name?: string;
  storeUrl?: string;
  status?: string;
  logo?: string;
  banner?: string;
  about?: string;
  contact?: { email?: string; phone?: string; website?: string; address?: string; city?: string; state?: string; country?: string };
  socials?: { instagram?: string; whatsappPhone?: string; whatsappLink?: string };
  currency?: { base?: string; legacy?: string };
  settings?: { storeFrontActive?: boolean; storeNotice?: string; shipping?: { feeActive?: boolean; freeShippingThreshold?: number; mode?: string | null; zones?: unknown[] } };
  paymentMethods?: {
    connectedGateways?: Array<{ provider?: string; environment?: string }>;
    preferredGatewayProvider?: string;
    bankTransfer?: boolean;
    creditCard?: boolean;
    paymentOnDelivery?: boolean;
    payable?: { card?: boolean; bankTransfer?: boolean; cashOnDelivery?: boolean; [method: string]: boolean | undefined };
    bankTransferAccounts?: Array<{ bankName?: string; accName?: string; accNo?: string; label?: string; instructions?: string | null }>;
  };
};

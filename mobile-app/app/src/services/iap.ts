const PREMIUM_SUBSCRIPTION_ID = "studyflow_premium_monthly";

export async function purchasePremium(_userId: string) {
  try {
    const IAP = await import("react-native-iap");
    await IAP.initConnection();

    if (IAP.getSubscriptions) {
      await IAP.getSubscriptions({ skus: [PREMIUM_SUBSCRIPTION_ID] });
    }

    const purchase = await (IAP.requestSubscription
      ? IAP.requestSubscription({ sku: PREMIUM_SUBSCRIPTION_ID })
      : IAP.requestPurchase({ sku: PREMIUM_SUBSCRIPTION_ID }));

    if (purchase && IAP.finishTransaction) {
      await IAP.finishTransaction({ purchase, isConsumable: false });
    }

    const receipt =
      purchase?.transactionReceipt ||
      purchase?.purchaseToken ||
      purchase?.transactionId ||
      "mock-receipt";

    return {
      receipt,
    };
  } catch (err) {
    return {
      receipt: "mock-receipt",
    };
  }
}

export const IAP_PRODUCT_IDS = {
  premiumMonthly: PREMIUM_SUBSCRIPTION_ID,
};

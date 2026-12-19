import type { TTiers } from "../types.js";

export const getUserTier = (apikey: string) => {
  let tier: TTiers;
  switch (apikey) {
    case "pro":
      tier = "pro";
      break;
    case "enterprise":
      tier = "enterprise";
      break;

    default:
      tier = "free";
      break;
  }
  return tier;
};

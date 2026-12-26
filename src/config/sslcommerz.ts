// The package does not include TypeScript declarations.
// @ts-ignore
import SSLCommerz  from 'sslcommerz-lts';
import "dotenv/config";

const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

const sslcommerz = new SSLCommerz(
  process.env.SSLCOMMERZ_STORE_ID!,
  process.env.SSLCOMMERZ_STORE_PASSWORD!,
  isLive,
);

export default sslcommerz;

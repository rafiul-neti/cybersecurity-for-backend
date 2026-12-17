import http, { type RequestOptions } from "node:http";
import type { TTiers } from "./types.js";

function makeRequest(requestNumber: number, tier: TTiers) {
  return new Promise((resolve, reject) => {
    const options: RequestOptions = {
      hostname: "localhost",
      port: 3000,
      path: "/api/data",
      headers: { "x-api-key": tier },
    };

    const req = http.get(options, (res) => {
      let data = "";

      res.on("data", (chunk) => (data += chunk));
      res.on(`end`, () => {
        const rateLimitLimit = res.headers[`ratelimit-limit`];
        const rateLimitRemaining = res.headers[`ratelimit-remaining`];
        const rateLimitReset = res.headers[`ratelimit-reset`];

        // console.log(res.headers);

        const currentDate = new Date();
        const resetDate = new Date(
          currentDate.getTime() + Number(rateLimitReset) * 1000,
        );

        // format the output with headers

        console.log(
          `Request ${requestNumber} (Tier: ${tier}): ${res.statusCode}`,
        );
        console.log(
          ` Headers: Limit=${rateLimitLimit}, Remaining=${rateLimitRemaining}, Reset=${rateLimitReset}`,
        );
        console.log(
          ` Reset Time (calculated): ${resetDate.toLocaleTimeString()}`,
        );

        console.log(` Current Time: ${currentDate.toLocaleTimeString()}`);
        console.log(` Response: ${data.substring(0, 100)}...`);
        console.log(``); // empty line for readability

        // Response completes - calls resolve()
        resolve({
          status: res.statusCode,
          data,
        });
      });
    });

    req.on(`error`, (err) => {
      console.log(`Request ${requestNumber}: Error - ${err.message}`);

      //   Requests fails - calls reject()
      reject(err);
    });
  });
}

async function demoRateLimit() {
  console.log(`Starting rate limit demo with tier based rate limiting...\n`);
  console.log(
    `Rate limit: 3 requests per 10 seconds in 'free' tier,\n5 requests per 10 seconds in 'pro' tier,\n10 requests per 10 seconds in 'enterprise' tier, \n`,
  );

  // Demo 1: Make requests as free (should hit rate limit)
  console.log(`=== Demo 1: Multiple requests as 'free' ===`);
  for (let index = 1; index <= 5; index++) {
    await makeRequest(index, "free");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Demo 2: Make requests as pro (should have own limit)
  console.log(`\n=== Demo 2: Multiple requests as 'pro' ===`);
  for (let index = 6; index <= 11; index++) {
    await makeRequest(index, "pro");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Demo 3:Alternate between tiers to show independent limits
  console.log(
    `\n=== Demo 3: Interleaved requests from 'free' tier and 'enterprise' tier ===`,
  );
  for (let index = 12; index <= 21; index++) {
    const tiers = index % 2 === 0 ? "free" : "enterprise";
    await makeRequest(index, tiers);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log(`\nDemo completed`);
  console.log(`notice how each tier has their own rate limit bucket`);
}

demoRateLimit();

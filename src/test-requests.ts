import http, { type RequestOptions } from "node:http";

function makeRequest(requestNumber: number, userId = `anynomous`) {
  return new Promise((resolve, reject) => {
    const options: RequestOptions = {
      hostname: "localhost",
      port: 3000,
      path: "/api/data",
      headers: { "x-user-id": userId },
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
          `Request ${requestNumber} (User: ${userId}): ${res.statusCode}`,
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
  console.log(`Starting rate limit demo with user based rate limiting...\n`);
  console.log(`Rate limit: 3 requests per 10 seconds per user\n`);

  // Demo 1: Make requests as user1 (should hit rate limit)
  console.log(`=== Demo 1: Multiple requests as user1 ===`);
  for (let index = 1; index <= 5; index++) {
    await makeRequest(index, "user1");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Demo 2: Make requests as user1 (should have own limit)
  console.log(`\n=== Demo 2: Multiple requests as user2 ===`);
  for (let index = 6; index <= 10; index++) {
    await makeRequest(index, "user2");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Demo 3:Alternate between users to show independent limits
  console.log(`\n=== Demo 3: Interleaved requests from user1 and user3 ===`);
  for (let index = 11; index <= 16; index++) {
    const user_id = index % 2 === 0 ? "user1" : "user3";
    await makeRequest(index, user_id);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log(`\n Demo completed`);
  console.log(`notice how each user has their own rate limit bucket`);
}

demoRateLimit();

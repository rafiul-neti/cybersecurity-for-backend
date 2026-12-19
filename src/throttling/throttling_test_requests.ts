import http from "node:http";

function makeRequest(requestNumber: number, testStartTime = Date.now()) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://localhost:3000/api/throttling`, (res) => {
      let data = "";

      res.on("data", (chunk) => (data += chunk));
      res.on(`end`, () => {
        const rateLimitLimit = res.headers[`ratelimit-limit`];
        const rateLimitRemaining = res.headers[`ratelimit-remaining`];
        const rateLimitReset = res.headers[`ratelimit-reset`];

        const currentDate = new Date();
        const resetDate = new Date(
          currentDate.getTime() + Number(rateLimitReset) * 1000,
        );

        // format the output with headers

        console.log(`Request ${requestNumber}: ${res.statusCode}`);
        console.log(
          ` Headers: Limit=${rateLimitLimit}, Remaining=${rateLimitRemaining}, Reset=${rateLimitReset}`,
        );
        console.log(
          ` Reset Time (calculated): ${resetDate.toLocaleTimeString()}`,
        );
        const elapsedSeconds = Math.round((Date.now() - testStartTime) / 1000);

        console.log(
          ` Current Time: ${currentDate.toLocaleTimeString()} (t=${elapsedSeconds}s)`,
        );
        console.log(` Response: ${data.substring(0, 100)}...`);
        console.log(``); // empty line for readability

        // Response completes - calls resolve()
        resolve({
          status: res.statusCode,
          data,
          headers: {
            limit: rateLimitLimit,
            remaining: rateLimitRemaining,
            reset: rateLimitReset,
          },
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

async function demoThrottle() {
  const testStartTime = Date.now();

  console.log(`Starting throttle demo - burst of 5 requests...\n`);
  console.log(`Sending 5 requests with tiny delays to test rate limiting\n`);

  console.log(`=== Burst 1: 7 rapid requests ===`);

  // Send first burst with very small (50ms) delay between each
  for (let index = 1; index <= 7; index++) {
    makeRequest(index, testStartTime);
    await new Promise((resolve) => setTimeout(resolve, 50)); // 50ms delay
  }

  //   Wait 16 seconds for first burst to complete
  await new Promise((resolve) => setTimeout(resolve, 16 * 1000));

  console.log(`\n=== Burst 2: 7 rapid requests ===`);

  // Send second burst
  for (let index = 8; index <= 14; index++) {
    makeRequest(index, testStartTime);
    await new Promise((resolve) => setTimeout(resolve, 50)); // 50ms delay
  }

  //   Wait 16 seconds for first burst to complete
  await new Promise((resolve) => setTimeout(resolve, 16 * 1000));

  console.log(`\n=== Burst 3: 7 rapid requests ===`);

  // Send second burst
  for (let index = 15; index <= 21; index++) {
    makeRequest(index, testStartTime);
    await new Promise((resolve) => setTimeout(resolve, 50)); // 50ms delay
  }

  //   Wait 20 seconds for first burst to complete
  await new Promise((resolve) => setTimeout(resolve, 20 * 1000));

  console.log(`\nBurst test completed!`);
}

demoThrottle();

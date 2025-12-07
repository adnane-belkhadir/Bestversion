import "dotenv/config";
import serverless from "serverless-http";
import { createServer } from "../../server";

// Create the Express app and wrap it with serverless-http for Netlify Functions
const app = createServer();

// Export handler for Netlify Functions
export const handler = serverless(app, {
  // Configure serverless-http options
  basePath: "/.netlify/functions/api",
  // Set request and response limits for Netlify
  request: {
    // Don't buffer the request body (handle streaming)
    stealth: true,
  },
});

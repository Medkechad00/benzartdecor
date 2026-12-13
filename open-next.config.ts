import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No shared ISR cache until withdrawal and private-media tests pass on Workers.
export default defineCloudflareConfig({});

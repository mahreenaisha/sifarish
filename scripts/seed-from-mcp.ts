import fs from "node:fs/promises";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { DINEOUT_MCP_URL } from "../lib/mcp/oauth";
import { parseMcpToolResult } from "../lib/mcp/parse";
import type { Restaurant } from "../lib/types";

const VIT_LAT = 12.9692;
const VIT_LNG = 79.1559;
const QUERIES = ["cafe", "North Indian", "Chinese", "Biryani", "Katpadi"];

interface McpSearchRestaurant {
  id: string;
  name: string;
  cuisine?: string[];
  locality?: string;
  area?: string;
  costForTwo?: string;
  imageUrl?: string;
  distance?: string;
  rating?: { value?: string; count?: number };
}

function parseDistanceKm(distanceStr?: string): number {
  if (!distanceStr) return 1.5;
  const match = distanceStr.match(/([\d.]+)/);
  return match ? Number(match[1]) : 1.5;
}

async function main() {
  const tokenArg = process.argv.find((a) => a.startsWith("--token="))?.split("=")[1];
  const token = tokenArg ?? process.env.SWIGGY_MCP_TOKEN;

  if (!token) {
    console.error(
      "Missing SWIGGY_MCP_TOKEN. Run OAuth first or pass SWIGGY_MCP_TOKEN=<access_token>."
    );
    process.exit(1);
  }

  const restaurantsPath = path.join(process.cwd(), "data", "restaurants.json");
  const existing = JSON.parse(await fs.readFile(restaurantsPath, "utf8")) as Restaurant[];

  const client = new Client({ name: "sifarish-seed", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(new URL(DINEOUT_MCP_URL), {
    requestInit: { headers: { Authorization: `Bearer ${token}` } },
  });

  await client.connect(transport);

  const foundMap = new Map<string, McpSearchRestaurant>();
  for (const query of QUERIES) {
    const raw = await client.callTool({
      name: "search_restaurants_dineout",
      arguments: {
        query,
        latitude: VIT_LAT,
        longitude: VIT_LNG,
        limit: 10,
      },
    });
    const parsed = parseMcpToolResult<{ restaurants?: McpSearchRestaurant[] }>(
      raw as Parameters<typeof parseMcpToolResult>[0]
    );
    if (parsed.ok && parsed.data?.restaurants) {
      for (const r of parsed.data.restaurants) {
        if (r.id && !foundMap.has(r.id)) {
          foundMap.set(r.id, r);
        }
      }
    }
  }

  await transport.close().catch(() => {});

  const mcpList = Array.from(foundMap.values());
  console.log(`Found ${mcpList.length} unique Dineout restaurants near VIT Vellore.`);

  const updated = existing.map((slot, idx) => {
    const mcp = mcpList[idx];
    if (!mcp) return slot;
    return {
      ...slot,
      mcpId: mcp.id,
      name: mcp.name || slot.name,
      cuisine: mcp.cuisine?.length ? mcp.cuisine : slot.cuisine,
      locality: mcp.locality || slot.locality,
      area: mcp.area || slot.area,
      costForTwo: mcp.costForTwo || slot.costForTwo,
      imageUrl: mcp.imageUrl || slot.imageUrl,
      distanceKm: parseDistanceKm(mcp.distance) || slot.distanceKm,
      avgRating: mcp.rating?.value ? Number(mcp.rating.value) || slot.avgRating : slot.avgRating,
      source: "mcp" as const,
    };
  });

  await fs.writeFile(restaurantsPath, JSON.stringify(updated, null, 2) + "\n", "utf8");
  console.log("Updated data/restaurants.json with live MCP IDs.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

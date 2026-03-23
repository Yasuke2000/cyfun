import { Client } from "@microsoft/microsoft-graph-client";
import { ConfidentialClientApplication } from "@azure/msal-node";

// Create a Graph client using app-only (client credentials) authentication
// Used in API routes for background tenant scanning
export async function getAppOnlyGraphClient(): Promise<Client> {
  const msalConfig = {
    auth: {
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      authority: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID!}`,
    },
  };

  const cca = new ConfidentialClientApplication(msalConfig);

  const tokenResponse = await cca.acquireTokenByClientCredential({
    scopes: ["https://graph.microsoft.com/.default"],
  });

  if (!tokenResponse?.accessToken) {
    throw new Error("Failed to acquire access token for Microsoft Graph");
  }

  return Client.init({
    authProvider: (done) => {
      done(null, tokenResponse.accessToken);
    },
  });
}

// Create a Graph client using a delegated access token (from user login)
export function getDelegatedGraphClient(accessToken: string): Client {
  return Client.init({
    authProvider: (done) => {
      done(null, accessToken);
    },
  });
}

// Helper to make paginated Graph API requests
export async function getAllPages<T>(
  client: Client,
  endpoint: string
): Promise<T[]> {
  const results: T[] = [];
  let response = await client.api(endpoint).get();

  results.push(...(response.value || []));

  while (response["@odata.nextLink"]) {
    response = await client
      .api(response["@odata.nextLink"])
      .get();
    results.push(...(response.value || []));
  }

  return results;
}

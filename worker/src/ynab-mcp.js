import { McpAgent } from "agents/mcp";
import { createYnabServer } from "../../index.js";
import { remoteServerInfo } from "./brand-assets.js";
import { hostedServerOptions } from "./hosted-options.js";

export class YnabMCP extends McpAgent {
  getEventStore() {
    return undefined;
  }

  async init() {
    const { server } = createYnabServer({
      ...hostedServerOptions(this.env, this.props, this.name),
      serverInfo: remoteServerInfo(this.env.CONNECTOR_BASE_URL),
    });
    this.server = server;
  }
}

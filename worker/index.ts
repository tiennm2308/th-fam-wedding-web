import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";
import {apiRequestGate, withApiCors} from '../lib/api-request';

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const blocked = apiRequestGate(request);
    if (blocked) return blocked;
    // Country-level edge metadata only; no GPS prompt or external geolocation service.
    if(new URL(request.url).pathname === '/api/locale') {
      const country = (request as Request & {cf?:{country?:string}}).cf?.country || request.headers.get('CF-IPCountry');
      return withApiCors(request, Response.json({country:typeof country==='string'?country:null},{headers:{'Cache-Control':'private, no-store','Vary':'Accept-Language'}}));
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    try {
      return withApiCors(request, await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx)));
    } catch (error) {
      if (new URL(request.url).pathname.startsWith('/api/')) {
        return withApiCors(request, Response.json({error: 'Chưa thực hiện được yêu cầu. Bạn thử lại nhé.'}, {status: 500}));
      }
      throw error;
    }
  },
};

export default worker;

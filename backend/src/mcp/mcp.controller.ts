import { All, Controller, Logger, Req, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { McpService } from './mcp.service';

// Streamable-HTTP MCP endpoint (SEP-1649).
// Each request gets its own server + transport pair for full isolation.
// Excluded from OpenAPI because the payload schema is defined by the MCP spec,
// not by controller decorators.

type StreamableHTTPServerTransport = {
  handleRequest: (req: Request, res: Response, body?: unknown) => Promise<void>;
  close: () => void;
};

let TransportCtor: new (opts: {
  sessionIdGenerator?: () => string | undefined;
}) => StreamableHTTPServerTransport;

async function loadTransportCtor() {
  if (!TransportCtor) {
    const mod =
      await import('@modelcontextprotocol/sdk/server/streamableHttp.js');
    TransportCtor = mod.StreamableHTTPServerTransport as typeof TransportCtor;
  }
  return TransportCtor;
}

@ApiExcludeController()
@SkipThrottle()
@Controller('mcp')
export class McpController {
  private readonly logger = new Logger(McpController.name);

  constructor(private readonly mcp: McpService) {}

  @All()
  async handle(@Req() req: Request, @Res() res: Response) {
    const Ctor = await loadTransportCtor();
    const transport = new Ctor({ sessionIdGenerator: undefined });
    const server = await this.mcp.createServer();

    const cleanup = () => {
      try {
        transport.close();
      } catch (err) {
        this.logger.debug(`transport close: ${(err as Error).message}`);
      }
      try {
        server.close();
      } catch (err) {
        this.logger.debug(`server close: ${(err as Error).message}`);
      }
    };
    res.on('close', cleanup);

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      this.logger.error(
        `MCP request failed: ${(err as Error).message}`,
        (err as Error).stack,
      );
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: { code: -32603, message: 'Internal server error' },
          id: null,
        });
      }
    }
  }
}

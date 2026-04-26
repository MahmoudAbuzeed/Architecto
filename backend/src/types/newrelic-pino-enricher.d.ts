declare module '@newrelic/pino-enricher' {
  import type { LoggerOptions } from 'pino';
  const createFormatter: () => Partial<LoggerOptions>;
  export default createFormatter;
}

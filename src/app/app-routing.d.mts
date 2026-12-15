export interface ParsedAppLocation {
  segments: string[];
  query: URLSearchParams;
}
export declare function normalizeBasePath(baseHref?: string): string;
export declare function parseAppLocation(pathname: string, search?: string, basePath?: string): ParsedAppLocation;
export declare function buildAppLocation(basePath: string, routePath?: string, query?: string): string;

export declare function migrateLegacyHash(hash: string, search?: string, basePath?: string): string | null;

export declare function parseLegacyUnitIndex(segment: string | null | undefined, unitCount: number): number | null;

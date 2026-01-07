declare module 'expo-file-system' {
  export const documentDirectory: string | null;
  export const cacheDirectory: string | null;
  export const bundleDirectory: string | null;

  export interface DownloadResumable {
    pauseAsync(): Promise<void>;
    resumeAsync(): Promise<void>;
    savable(): boolean;
    fileUri: string;
    url: string;
    // Add other properties and methods as needed based on actual usage
  }

  export interface FileInfo {
    exists: boolean;
    uri: string;
    size?: number;
    isDirectory?: boolean;
    md5?: string;
    modificationTime?: number;
  }

  export function getInfoAsync(
    fileUri: string,
    options?: { size?: boolean; md5?: boolean }
  ): Promise<FileInfo>;

  export function readAsStringAsync(
    fileUri: string,
    options?: { encoding?: string }
  ): Promise<string>;

  export function writeAsStringAsync(
    fileUri: string,
    contents: string,
    options?: { encoding?: string }
  ): Promise<void>;

  export function deleteAsync(fileUri: string, options?: { idempotent?: boolean }): Promise<void>;

  export function moveAsync(options: { from: string; to: string }): Promise<void>;

  export function copyAsync(options: { from: string; to: string }): Promise<void>;

  export function makeDirectoryAsync(
    fileUri: string,
    options?: { intermediates?: boolean }
  ): Promise<void>;

  export function readDirectoryAsync(fileUri: string): Promise<string[]>;

  export function downloadAsync(
    uri: string,
    fileUri: string,
    options?: { md5?: boolean; headers?: Record<string, string> }
  ): Promise<{
    uri: string;
    status: number;
    headers: Record<string, string>;
    md5?: string;
  }>;

  export function uploadAsync(
    url: string,
    fileUri: string,
    options: {
      httpMethod?: 'POST' | 'PUT' | 'PATCH';
      headers?: Record<string, string>;
      fieldName?: string;
      mimeType?: string;
      parameters?: Record<string, string>;
      sessionType?: string;
    }
  ): Promise<{
    uri: string;
    status: number;
    headers: Record<string, string>;
    body?: string;
  }>;
}

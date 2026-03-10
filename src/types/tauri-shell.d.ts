declare module '@tauri-apps/api/shell' {
  export function open(url: string): Promise<void>
}

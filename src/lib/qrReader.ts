import { shallowRef } from 'vue'

/** Not in TypeScript's DOM types: Chrome on Android has it, Safari and Firefox don't. */
interface BarcodeDetector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>
}

declare global {
  interface Window {
    BarcodeDetector?: {
      new (options: { formats: string[] }): BarcodeDetector
      getSupportedFormats: () => Promise<string[]>
    }
  }
}

const FORMAT = 'qr_code'

/** False until the browser has answered, and where it can't read QR codes by itself. */
export const canReadQrCodes = shallowRef(false)

if (window.BarcodeDetector && 'mediaDevices' in navigator) {
  window.BarcodeDetector.getSupportedFormats().then(
    (formats) => (canReadQrCodes.value = formats.includes(FORMAT)),
    () => {},
  )
}

/** The returned function gives the text of the QR code in the picture, if there is one. */
export function createQrReader() {
  const detector = window.BarcodeDetector && new window.BarcodeDetector({ formats: [FORMAT] })
  return async (video: HTMLVideoElement) => (await detector?.detect(video))?.[0]?.rawValue
}

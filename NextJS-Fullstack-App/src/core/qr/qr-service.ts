import QRCode from 'qrcode';

export class QrService {
  /**
   * Generate SVG string for public traceability QR Code
   */
  static async generateSvg(publicTraceUrl: string): Promise<string> {
    return QRCode.toString(publicTraceUrl, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#1B4332', // Sustainable forest green
        light: '#FFFFFF',
      },
    });
  }

  /**
   * Generate Data URL for image tag embedding
   */
  static async generateDataUrl(publicTraceUrl: string): Promise<string> {
    return QRCode.toDataURL(publicTraceUrl, {
      margin: 2,
      color: {
        dark: '#1B4332',
        light: '#FFFFFF',
      },
    });
  }

  /**
   * Build the canonical short public trace URL
   */
  static buildPublicUrl(code: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://circulartrace.id';
    return `${baseUrl}/trace/${code}`;
  }
}

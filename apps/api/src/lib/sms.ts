/**
 * SMS Provider Interface
 * Supports multiple providers with a unified interface
 */

export interface SmsProvider {
  /** Send an SMS message */
  send(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }>;
  
  /** Provider name for logging */
  readonly name: string;
}

/**
 * Console SMS Provider (Development)
 * Logs OTP codes to console instead of sending real SMS
 */
export class ConsoleSmsProvider implements SmsProvider {
  readonly name = 'console';
  
  async send(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    console.log('\n📱 [CONSOLE SMS] ==============================');
    console.log(`   To: ${to}`);
    console.log(`   Message: ${message}`);
    console.log('==============================================\n');
    
    return { success: true, messageId: `console-${Date.now()}` };
  }
}

/**
 * Termii SMS Provider (Production)
 * https://termii.com - African-focused SMS provider
 */
export class TermiiSmsProvider implements SmsProvider {
  readonly name = 'termii';
  
  private readonly apiKey: string;
  private readonly senderId: string;
  private readonly baseUrl = 'https://api.ng.termii.com';
  
  constructor(apiKey: string, senderId: string = 'BAZ') {
    this.apiKey = apiKey;
    this.senderId = senderId;
  }
  
  async send(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Termii expects phone in international format without +
      const cleanTo = to.startsWith('+') ? to.slice(1) : to;
      
      const response = await fetch(`${this.baseUrl}/api/sms/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: this.apiKey,
          to: cleanTo,
          from: this.senderId,
          sms: message,
          type: 'plain',
          channel: 'generic',
        }),
      });
      
      const data = await response.json() as Record<string, unknown>;
      
      if (!response.ok) {
        return { 
          success: false, 
          error: (data.message as string) || `Termii API error: ${response.status}` 
        };
      }
      
      return { 
        success: true, 
        messageId: data.message_id as string 
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

/**
 * Factory function to get the appropriate SMS provider
 */
export function getSmsProvider(): SmsProvider {
  const provider = process.env.SMS_PROVIDER?.toLowerCase() || 'console';
  
  switch (provider) {
    case 'termii':
      const apiKey = process.env.TERMII_API_KEY;
      const senderId = process.env.TERMII_SENDER_ID || 'BAZ';
      
      if (!apiKey) {
        console.warn('⚠️ TERMII_API_KEY not set, falling back to console provider');
        return new ConsoleSmsProvider();
      }
      
      return new TermiiSmsProvider(apiKey, senderId);
      
    case 'console':
    default:
      return new ConsoleSmsProvider();
  }
}
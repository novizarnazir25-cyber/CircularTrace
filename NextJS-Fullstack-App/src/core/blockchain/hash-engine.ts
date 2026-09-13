import crypto from 'crypto';

/**
 * Deterministically serialize any object by recursively sorting its keys.
 * Ensures that JSON key order does not affect cryptographic SHA-256 hashes.
 */
export function canonicalStringify(obj: any): string {
  if (obj === null || obj === undefined) return '';
  if (typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalStringify).join(',') + ']';
  }
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map(key => JSON.stringify(key) + ':' + canonicalStringify(obj[key]));
  return '{' + pairs.join(',') + '}';
}

/**
 * Compute SHA-256 hash of a string
 */
export function sha256(data: string): string {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

/**
 * Compute canonical payload hash
 */
export function computePayloadHash(payload: Record<string, any>): string {
  return sha256(canonicalStringify(payload));
}

/**
 * Compute cryptographic Event Hash linking the previous event hash.
 * Formula: SHA-256( PreviousHash || EventType || CanonicalPayload || ISO_Timestamp || ActorUserId )
 */
export function computeEventHash(params: {
  previousHash?: string | null;
  eventType: string;
  payload: Record<string, any>;
  timestamp: string | Date;
  actorUserId: string;
}): string {
  const prev = params.previousHash || 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
  const isoTime = typeof params.timestamp === 'string' ? params.timestamp : params.timestamp.toISOString();
  const canonicalPayload = canonicalStringify(params.payload);
  
  const rawString = `${prev}:${params.eventType}:${canonicalPayload}:${isoTime}:${params.actorUserId}`;
  return sha256(rawString);
}

/**
 * Verify event hash integrity (tamper detection)
 */
export function verifyEventIntegrity(event: {
  previousEventHash?: string | null;
  eventType: string;
  payloadJson: string;
  timestamp: Date | string;
  actorUserId: string;
  eventHash: string;
}): boolean {
  try {
    const payload = JSON.parse(event.payloadJson);
    const expectedHash = computeEventHash({
      previousHash: event.previousEventHash,
      eventType: event.eventType,
      payload,
      timestamp: event.timestamp,
      actorUserId: event.actorUserId,
    });
    return expectedHash.toLowerCase() === event.eventHash.toLowerCase();
  } catch (err) {
    return false;
  }
}
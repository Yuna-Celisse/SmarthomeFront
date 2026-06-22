/**
 * Huawei Cloud Derived AK/SK Signer (V11-HMAC-SHA256)
 *
 * For Standard/Enterprise tier IoTDA instances.
 * Matches the official @huaweicloud/huaweicloud-sdk-core DerivedAKSKSigner.js
 * and the working Python BasicCredentials + with_derived_predicate() pattern.
 */

import { createHash, createHmac } from 'node:crypto';

function sha256Hex(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacHex(key: string | Buffer, msg: string | Buffer): string {
  return createHmac('sha256', key).update(msg).digest('hex');
}

function hmacBuf(key: string | Buffer, msg: string | Buffer): Buffer {
  return createHmac('sha256', key).update(msg).digest();
}

/**
 * Canonical URI: URL-encode each path segment, then add trailing "/".
 */
function canonicalURI(inputUri: string): string {
  const segments = inputUri.split('/');
  const encoded = segments.map((s) => encodeURIComponent(s));
  let path = encoded.join('/');
  if (!path.endsWith('/')) path += '/';
  return path;
}

/**
 * RFC 3986 percent-encoding for query string values.
 */
function urlEncode(str: string): string {
  return encodeURIComponent(str);
}

function buildCanonicalQuery(query: Record<string, string>): string {
  if (!query || Object.keys(query).length === 0) return '';
  return Object.keys(query)
    .sort()
    .map((k) => `${urlEncode(k)}=${urlEncode(query[k])}`)
    .join('&');
}

export class Signer {
  private ak: string;
  private sk: string;
  private region: string;

  constructor(ak: string, sk: string, region: string) {
    this.ak = ak;
    this.sk = sk;
    this.region = region;
  }

  /**
   * Sign a request and return the signed headers.
   */
  sign(
    method: string,
    uri: string,
    query: Record<string, string>,
    requestHeaders: Record<string, string>,
    body: string | null,
  ): Record<string, string> {
    // Build timestamp
    const sdkDate = this.buildSdkDate();
    const dateStr = sdkDate.substring(0, 8); // YYYYMMDD

    // Collect all headers (request headers + auth headers)
    const allHeaders: Record<string, string> = {};
    Object.assign(allHeaders, requestHeaders);
    allHeaders['x-sdk-date'] = sdkDate;

    // Sort by lowercase key
    const sortedKeys = Object.keys(allHeaders).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase()),
    );
    const signedHeaderNames = sortedKeys.join(';').toLowerCase();

    // Build canonical headers
    let canonicalHeaders = '';
    for (const key of sortedKeys) {
      canonicalHeaders += `${key.toLowerCase()}:${allHeaders[key]}\n`;
    }

    // Build canonical request
    const curi = canonicalURI(uri.split('?')[0]);
    const cqs = buildCanonicalQuery(query);
    const payloadHash = sha256Hex(body || '');
    const canonicalRequest = [
      method.toUpperCase(),
      curi,
      cqs,
      canonicalHeaders,
      signedHeaderNames,
      payloadHash,
    ].join('\n');

    // Build string to sign (V11-HMAC-SHA256 = 4 lines)
    const info = `${dateStr}/${this.region}/iotda`;
    const canonicalRequestHash = sha256Hex(canonicalRequest);
    const stringToSign = [
      'V11-HMAC-SHA256',
      sdkDate,
      info,
      canonicalRequestHash,
    ].join('\n');

    // HKDF key derivation
    const derivationKey = this.deriveKey(info);

    // Sign
    const signature = hmacHex(derivationKey, stringToSign);

    // Authorization header
    const authorization =
      `V11-HMAC-SHA256 Credential=${this.ak}/${info}, ` +
      `SignedHeaders=${signedHeaderNames}, Signature=${signature}`;

    return {
      Authorization: authorization,
      'X-Sdk-Date': sdkDate,
    };
  }

  /**
   * HKDF-based key derivation matching the official SDK.
   *
   * Step 1 (extract): PRK = HMAC-SHA256(key=AK, msg=SK)
   * Step 2 (expand):  DerKey = HMAC-SHA256(key=PRK, msg=info|0x01)
   */
  private deriveKey(info: string): string {
    const prk = hmacBuf(Buffer.from(this.ak, 'utf-8'), Buffer.from(this.sk, 'utf-8'));
    const infoBytes = Buffer.from(info, 'utf-8');
    const expandMsg = Buffer.concat([infoBytes, Buffer.from([0x01])]);
    const derKeyBuf = hmacBuf(prk, expandMsg);
    return derKeyBuf.toString('hex');
  }

  private buildSdkDate(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
      `T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`
    );
  }
}

/**
 * Calculate the net amount for a transaction by matching outputs to UTXOs
 * Returns the sum of outputs that belong to the wallet (are in UTXOs)
 */
export function calculateTransactionAmount(txid: string, utxos: Array<{ outpoint: string; amount_sat: number }>): number {
  // Find all UTXOs that belong to this transaction
  const txUtxos = utxos.filter(utxo => utxo.outpoint.startsWith(txid));
  // Sum their amounts
  return txUtxos.reduce((sum, utxo) => sum + utxo.amount_sat, 0);
}

/**
 * Parse Bitcoin transaction hex to extract output amounts
 * Returns the value of the first output (fallback if UTXOs not available)
 */
export function parseTransactionAmount(txHex: string): number {
  try {
    // Convert hex to bytes
    const bytes = new Uint8Array(txHex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
    
    // Skip version (4 bytes) and input count
    let offset = 4;
    
    // Read input count (varint)
    const inputCount = readVarInt(bytes, offset);
    offset = inputCount.offset;
    
    // Skip all inputs
    for (let i = 0; i < inputCount.value; i++) {
      // Skip previous output (36 bytes: 32 byte txid + 4 byte index)
      offset += 36;
      
      // Read script length (varint)
      const scriptLen = readVarInt(bytes, offset);
      offset = scriptLen.offset;
      
      // Skip script
      offset += scriptLen.value;
      
      // Skip sequence (4 bytes)
      offset += 4;
    }
    
    // Read output count (varint)
    const outputCount = readVarInt(bytes, offset);
    offset = outputCount.offset;
    
    // For now, return the first output value (most common case for receives)
    // In the future, we could match outputs to UTXOs to get the exact wallet amount
    if (outputCount.value > 0) {
      // Read first output value (8 bytes, little-endian)
      let value = 0;
      for (let j = 0; j < 8; j++) {
        value += bytes[offset + j] * Math.pow(256, j);
      }
      return value;
    }
    
    return 0;
  } catch (error) {
    console.error('Error parsing transaction:', error);
    return 0;
  }
}

/**
 * Parse Bitcoin transaction inputs from hex
 */
export interface TransactionInput {
  prevTxid: string;
  prevIndex: number;
  scriptLength: number;
  sequence: number;
}

export function parseTransactionInputs(txHex: string): TransactionInput[] {
  try {
    const bytes = new Uint8Array(txHex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
    const inputs: TransactionInput[] = [];
    
    // Skip version (4 bytes)
    let offset = 4;
    
    // Check for SegWit flag (0x00 0x01 after version)
    if (bytes.length > offset + 1 && bytes[offset] === 0x00 && bytes[offset + 1] === 0x01) {
      offset += 2; // Skip SegWit flag
    }
    
    // Read input count (varint)
    const inputCount = readVarInt(bytes, offset);
    offset = inputCount.offset;
    
    // Parse each input
    for (let i = 0; i < inputCount.value; i++) {
      // Read previous output txid (32 bytes, little-endian, needs to be reversed)
      const prevTxidBytes = bytes.slice(offset, offset + 32);
      const prevTxid = Array.from(prevTxidBytes).reverse().map(b => b.toString(16).padStart(2, '0')).join('');
      offset += 32;
      
      // Read previous output index (4 bytes, little-endian)
      let prevIndex = 0;
      for (let j = 0; j < 4; j++) {
        prevIndex += bytes[offset + j] * Math.pow(256, j);
      }
      offset += 4;
      
      // Read script length (varint)
      const scriptLen = readVarInt(bytes, offset);
      offset = scriptLen.offset;
      
      // Skip script
      offset += scriptLen.value;
      
      // Read sequence (4 bytes, little-endian)
      let sequence = 0;
      for (let j = 0; j < 4; j++) {
        sequence += bytes[offset + j] * Math.pow(256, j);
      }
      offset += 4;
      
      inputs.push({
        prevTxid,
        prevIndex,
        scriptLength: scriptLen.value,
        sequence,
      });
    }
    
    return inputs;
  } catch (error) {
    console.error('Error parsing transaction inputs:', error);
    return [];
  }
}

/**
 * Read a Bitcoin varint (variable-length integer)
 */
function readVarInt(bytes: Uint8Array, offset: number): { value: number; offset: number } {
  const firstByte = bytes[offset];
  
  if (firstByte < 0xfd) {
    return { value: firstByte, offset: offset + 1 };
  } else if (firstByte === 0xfd) {
    const value = bytes[offset + 1] + (bytes[offset + 2] << 8);
    return { value: value, offset: offset + 3 };
  } else if (firstByte === 0xfe) {
    let value = 0;
    for (let i = 0; i < 4; i++) {
      value += bytes[offset + 1 + i] * Math.pow(256, i);
    }
    return { value: value, offset: offset + 5 };
  } else {
    let value = 0;
    for (let i = 0; i < 8; i++) {
      value += bytes[offset + 1 + i] * Math.pow(256, i);
    }
    return { value: value, offset: offset + 9 };
  }
}


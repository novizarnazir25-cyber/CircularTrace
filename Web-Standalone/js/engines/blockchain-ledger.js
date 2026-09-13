/**
 * CIRCULARTRACE - Blockchain Ledger & Trust Layer Service
 * Provides cryptographic hashing, Merkle proofs, immutable event chaining,
 * and verifier digital signatures.
 *
 * Designed with Interface Adapter Pattern (easy swap to Polygon, Hyperledger, EVM).
 */

class BlockchainLedgerService {
  constructor() {
    this.chain = [];
    this.pendingEvents = [];
    this.subscribers = [];
    this.init();
  }

  // Pure JS SHA-256 fallback for 100% offline file:// support
  sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    const lengthProperty = 'length';
    let i, j;
    const result = '';
    const words = [];
    const asciiBitLength = ascii[lengthProperty] * 8;
    let hash = (this.sha256.h = this.sha256.h || []);
    const k = (this.sha256.k = this.sha256.k || []);
    let primeCounter = k[lengthProperty];

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 300; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += '\x80';
    while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
    for (i = 0; i < ascii[lengthProperty]; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return;
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;

    for (j = 0; j < words[lengthProperty]; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash;
      hash = hash.slice(0, 8);

      for (i = 0; i < 64; i++) {
        const i2 = i + j;
        const w15 = w[i - 15],
          w2 = w[i - 2];
        const a = hash[0],
          e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    let out = '';
    for (i = 0; i < 8; i++) {
      for (j = 3; j >= 0; j--) {
        const b = (hash[i] >> (8 * j)) & 255;
        out += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return '0x' + out;
  }

  init() {
    const saved = localStorage.getItem('circularTrace_ledger');
    if (saved) {
      try {
        this.chain = JSON.parse(saved);
        if (this.chain.length > 0) return;
      } catch (e) {
        console.warn('Failed to parse saved ledger, recreating genesis block', e);
      }
    }
    this.createGenesisBlock();
  }

  createGenesisBlock() {
    const genesisBlock = {
      blockNumber: 0,
      timestamp: '2026-01-01T00:00:00.000Z',
      previousHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
      merkleRoot: '0x0000000000000000000000000000000000000000000000000000000000000000',
      transactions: [
        {
          txHash: '0xgenesis_tx_00000000000000000000000000000000000000000000000000000000',
          eventType: 'GENESIS_INIT',
          lotId: 'SYSTEM',
          actor: 'CIRCULARTRACE_GENESIS',
          payloadHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
          signature: 'SIG_CIRCULARTRACE_MASTER_VALIDATOR',
          status: 'COMMITTED'
        }
      ],
      blockHash: '0x7a89b14f828a1c93a027df59bc38e920489cf301e5138127394d1f2b60481234',
      validator: 'CT-GENESIS-NODE'
    };
    this.chain = [genesisBlock];
    this.save();
  }

  computeMerkleRoot(txHashes) {
    if (!txHashes || txHashes.length === 0) return '0x0';
    if (txHashes.length === 1) return txHashes[0];

    let currentLevel = [...txHashes];
    while (currentLevel.length > 1) {
      const nextLevel = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
        nextLevel.push(this.sha256(left + right));
      }
      currentLevel = nextLevel;
    }
    return currentLevel[0];
  }

  recordEvent({ eventType, lotId, actorId, actorRole, payload, remarks = '' }) {
    const timestamp = new Date().toISOString();
    const payloadString = JSON.stringify(payload || {});
    const payloadHash = this.sha256(payloadString);
    const lastBlock = this.chain[this.chain.length - 1];
    const prevTxHash = lastBlock.transactions.length > 0 
      ? lastBlock.transactions[lastBlock.transactions.length - 1].txHash 
      : lastBlock.blockHash;

    const txContent = `${eventType}:${lotId}:${actorId}:${timestamp}:${payloadHash}:${prevTxHash}`;
    const txHash = this.sha256(txContent);

    // Mock ed25519 verifier signature
    const signature = `SIG_ED25519_${actorId.toUpperCase()}_${txHash.substring(2, 10)}`;

    const tx = {
      txHash,
      blockNumber: this.chain.length,
      timestamp,
      eventType,
      lotId,
      actorId,
      actorRole,
      payloadHash,
      previousTxHash: prevTxHash,
      signature,
      remarks,
      status: 'COMMITTED',
      payloadSummary: payload
    };

    // Mine a new block for the transaction (instant commit for high-speed UI)
    const blockNumber = this.chain.length;
    const previousHash = lastBlock.blockHash;
    const merkleRoot = this.computeMerkleRoot([txHash]);
    const blockHeader = `${blockNumber}:${previousHash}:${merkleRoot}:${timestamp}`;
    const blockHash = this.sha256(blockHeader);

    const newBlock = {
      blockNumber,
      timestamp,
      previousHash,
      merkleRoot,
      transactions: [tx],
      blockHash,
      validator: `CT-VALIDATOR-NODE-${actorRole || 'SYSTEM'}`
    };

    this.chain.push(newBlock);
    this.save();
    this.notifySubscribers(tx);
    return tx;
  }

  getTransactionsForLot(lotId) {
    const txs = [];
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.lotId === lotId || (tx.payloadSummary && tx.payloadSummary.lotNumber === lotId)) {
          txs.push({ ...tx, blockNumber: block.blockNumber, blockHash: block.blockHash });
        }
      }
    }
    return txs;
  }

  getAllTransactions() {
    const txs = [];
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        txs.push({ ...tx, blockHash: block.blockHash });
      }
    }
    return txs.reverse();
  }

  verifyChainIntegrity() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.previousHash !== previous.blockHash) {
        return { valid: false, brokenBlock: i, reason: 'Broken previous hash pointer' };
      }

      const txHashes = current.transactions.map(t => t.txHash);
      const computedMerkle = this.computeMerkleRoot(txHashes);
      if (current.merkleRoot !== computedMerkle) {
        return { valid: false, brokenBlock: i, reason: 'Merkle root mismatch' };
      }
    }
    return { valid: true, totalBlocks: this.chain.length, totalTx: this.getAllTransactions().length };
  }

  save() {
    localStorage.setItem('circularTrace_ledger', JSON.stringify(this.chain));
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notifySubscribers(event) {
    this.subscribers.forEach(cb => {
      try { cb(event); } catch (e) { console.error(e); }
    });
  }
}

// Global Singleton Export
window.BlockchainLedger = new BlockchainLedgerService();

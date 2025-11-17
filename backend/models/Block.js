const crypto = require('crypto');

/**
 * Block Class - Core blockchain building block
 * Represents a single block in any blockchain layer
 */
class Block {
  constructor(index, timestamp, transactions, prevHash = '', nonce = 0) {
    this.index = index;
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.prevHash = prevHash;
    this.nonce = nonce;
    this.hash = this.calculateHash();
  }

  /**
   * Calculate SHA-256 hash for this block
   * Includes: timestamp, transactions, prevHash, nonce
   */
  calculateHash() {
    const data = 
      this.timestamp + 
      JSON.stringify(this.transactions) + 
      this.prevHash + 
      this.nonce;
    
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  /**
   * Proof of Work - Mine block with difficulty
   * Finds nonce that produces hash starting with '0000'
   */
  mineBlock(difficulty = 4) {
    const target = '0'.repeat(difficulty);
    
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    
    console.log(`Block mined: ${this.hash} (nonce: ${this.nonce})`);
    return this.hash;
  }

  /**
   * Validate this block's hash
   */
  isValid() {
    return this.hash === this.calculateHash();
  }

  /**
   * Export block data
   */
  toJSON() {
    return {
      index: this.index,
      timestamp: this.timestamp,
      transactions: this.transactions,
      prevHash: this.prevHash,
      nonce: this.nonce,
      hash: this.hash
    };
  }
}

module.exports = Block;

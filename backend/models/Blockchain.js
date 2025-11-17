const Block = require('./Block');

/**
 * Blockchain Class - Base blockchain implementation
 * Can be used for Department, Class, Student chains
 */
class Blockchain {
  constructor(name, type, parentHash = null) {
    this.name = name;
    this.type = type; // 'department', 'class', 'student'
    this.chain = [];
    this.difficulty = 3; // Reduced from 4 to 3 for faster demo (3 zeros instead of 4)
    this.parentHash = parentHash;
    
    // Create genesis block
    this.createGenesisBlock();
  }

  /**
   * Create the first block (Genesis Block)
   * For child chains, prevHash = parent's latest hash
   */
  createGenesisBlock() {
    const genesisData = {
      type: 'genesis',
      chainType: this.type,
      name: this.name,
      message: `Genesis block for ${this.type}: ${this.name}`,
      createdAt: new Date().toISOString()
    };

    const genesis = new Block(
      0,
      Date.now(),
      [genesisData],
      this.parentHash || '0',
      0
    );

    genesis.mineBlock(this.difficulty);
    this.chain.push(genesis);
    
    console.log(`Genesis block created for ${this.type} chain: ${this.name}`);
  }

  /**
   * Get the latest block in this chain
   */
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Add a new block to the chain
   */
  addBlock(transactions) {
    const prevBlock = this.getLatestBlock();
    const newBlock = new Block(
      this.chain.length,
      Date.now(),
      transactions,
      prevBlock.hash,
      0
    );

    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
    
    console.log(`Block added to ${this.type} chain: ${this.name}`);
    return newBlock;
  }

  /**
   * Validate entire blockchain
   * Checks:
   * 1. Each block's hash is correct
   * 2. Each block's prevHash matches previous block's hash
   * 3. Proof of Work is valid
   */
  isValid() {
    // Check genesis block
    if (this.chain.length === 0) return false;

    // Validate genesis block parent hash
    if (this.parentHash !== null && this.chain[0].prevHash !== this.parentHash) {
      console.log(`Invalid parent hash for ${this.type} chain: ${this.name}`);
      return false;
    }

    // Validate each block
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const prevBlock = this.chain[i - 1];

      // Check if hash is valid
      if (!currentBlock.isValid()) {
        console.log(`Invalid hash at block ${i} in ${this.type} chain: ${this.name}`);
        return false;
      }

      // Check if prevHash matches
      if (currentBlock.prevHash !== prevBlock.hash) {
        console.log(`Broken chain at block ${i} in ${this.type} chain: ${this.name}`);
        return false;
      }

      // Check Proof of Work
      if (!currentBlock.hash.startsWith('0'.repeat(this.difficulty))) {
        console.log(`Invalid PoW at block ${i} in ${this.type} chain: ${this.name}`);
        return false;
      }
    }

    return true;
  }

  /**
   * Get all blocks
   */
  getAllBlocks() {
    return this.chain.map(block => block.toJSON());
  }

  /**
   * Get block by index
   */
  getBlock(index) {
    if (index >= 0 && index < this.chain.length) {
      return this.chain[index].toJSON();
    }
    return null;
  }

  /**
   * Search blocks by transaction content
   */
  searchBlocks(query) {
    return this.chain.filter(block => {
      const content = JSON.stringify(block.transactions).toLowerCase();
      return content.includes(query.toLowerCase());
    }).map(block => block.toJSON());
  }

  /**
   * Export blockchain data
   */
  toJSON() {
    return {
      name: this.name,
      type: this.type,
      parentHash: this.parentHash,
      difficulty: this.difficulty,
      length: this.chain.length,
      isValid: this.isValid(),
      blocks: this.getAllBlocks()
    };
  }
}

module.exports = Blockchain;

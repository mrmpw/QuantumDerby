# QuantumDerby Test Suite

This directory contains unit tests for the QuantumDerby smart contracts.

## Test Structure

### 1. `QuantumDerby.test.js`
Basic functionality tests covering:
- Contract deployment and initialization
- Race creation and validation
- Vault operations (deposit/withdraw)
- Race queries and data retrieval
- Race cancellation
- Gas estimation

### 2. `QuantumDerby.encrypted.test.js`
Encrypted betting functionality tests covering:
- Encrypted bet placement interface
- Bet tracking and validation
- Winner selection process
- Race settlement (manual and VRF-based)
- Prize claiming
- Refund claiming
- Complete race lifecycle integration

### 3. Mock Contracts
- `contracts/mocks/VRFCoordinatorV2Mock.sol`: Mock Chainlink VRF Coordinator for testing

## Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites
```bash
# Basic functionality tests
npm run test:basic

# Encrypted betting tests
npm run test:encrypted
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Tests with Gas Reporter
```bash
REPORT_GAS=true npm test
```

## Test Features

### ✅ Tested Functionality

**Core Features:**
- ✓ Contract deployment and ownership
- ✓ Race creation with multiple runners
- ✓ Input validation (runner count, lock time, etc.)
- ✓ Duplicate race ID prevention
- ✓ Vault deposit and withdrawal
- ✓ Vault balance tracking
- ✓ Race queries (list, get details, get runners)

**Race Management:**
- ✓ Race cancellation by organizer
- ✓ Cancellation restrictions (before lock time)
- ✓ Lock time enforcement

**Encrypted Betting:**
- ✓ Encrypted bet data acceptance (interface)
- ✓ Bet existence tracking
- ✓ Betting restrictions (non-existent race, after lock, cancelled)
- ✓ Winner selection request
- ✓ Manual race settlement
- ✓ Settlement validation

**Prize Distribution:**
- ✓ Prize claim restrictions (settled race required)
- ✓ Refund claim on cancelled races
- ✓ Double claim prevention

### ⚠️ Limitations

**FHE Encryption:**
The tests use mock encrypted data (random bytes) instead of actual FHE encryption. In production:
- Use `fhevmjs` library to properly encrypt bet data
- Integrate with Zama's fhEVM for on-chain FHE operations
- Generate valid input proofs for encrypted data

**VRF Integration:**
Tests use a mock VRF Coordinator. In production:
- Use Chainlink VRF V2.5 on Sepolia testnet
- Fund subscription with LINK tokens
- Handle VRF callback properly in `fulfillRandomWords`

**Gas Optimization:**
- Tests include gas estimation examples
- Use `REPORT_GAS=true` to see actual gas costs
- Optimize based on test results

## Test Environment

### Network Configuration
Tests run on Hardhat's local network by default. Configure in `hardhat.config.js`:

```javascript
module.exports = {
  networks: {
    hardhat: {
      chainId: 31337,
    },
  },
};
```

### Time Manipulation
Tests use Hardhat's time manipulation for testing time-based features:

```javascript
// Fast forward time
await ethers.provider.send("evm_increaseTime", [3600]); // 1 hour
await ethers.provider.send("evm_mine");
```

## Writing New Tests

### Test Template

```javascript
describe("Feature Name", function () {
  let contract;
  let owner;
  let user;

  beforeEach(async function () {
    // Setup code
    [owner, user] = await ethers.getSigners();
    // Deploy contracts...
  });

  it("Should do something", async function () {
    // Test code
    await expect(contract.someFunction())
      .to.emit(contract, "SomeEvent");
  });
});
```

### Best Practices

1. **Use descriptive test names** - Clearly state what is being tested
2. **Test edge cases** - Invalid inputs, boundary conditions
3. **Test error conditions** - Expect reverts with custom errors
4. **Test state changes** - Verify contract state after operations
5. **Use beforeEach** - Setup fresh state for each test
6. **Mock external dependencies** - Use mocks for external contracts

## Continuous Integration

Tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run Tests
  run: npm test

- name: Generate Coverage Report
  run: npm run test:coverage
```

## Debugging Tests

### Enable Console Logs
```javascript
console.log("Debug info:", someValue);
```

### Run Specific Test
```bash
npm test -- --grep "specific test name"
```

### Increase Verbosity
```bash
npm test -- --verbose
```

## Contributing

When adding new features:
1. Write tests first (TDD approach)
2. Ensure all existing tests pass
3. Add tests for edge cases
4. Update this README if needed

## Resources

- [Hardhat Testing Guide](https://hardhat.org/tutorial/testing-contracts)
- [Chai Assertion Library](https://www.chaijs.com/api/bdd/)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Zama fhEVM Documentation](https://docs.zama.ai/fhevm)
- [Chainlink VRF Documentation](https://docs.chain.link/vrf/v2/introduction)

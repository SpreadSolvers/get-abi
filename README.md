# get-abi

CLI tool to fetch and format smart contract ABI from Etherscan or Blockscout.

Output is human-readable (viem-style) by default — ideal for both humans and AI agents.

## Install

```sh
npm install -g get-abi
```

## Usage

```sh
get-abi get <chainId> <address> [options]
```

### Arguments

| Argument  | Description                          |
| --------- | ------------------------------------ |
| `chainId` | Chain ID (e.g. `1`, `8453`, `42161`) |
| `address` | Contract address (`0x...`)           |

### Options

| Option             | Description                                                         |
| ------------------ | ------------------------------------------------------------------- |
| `--blockscout-url` | Blockscout instance base URL (uses Blockscout instead of Etherscan) |
| `--raw-abi`        | Output traditional JSON ABI format instead of human-readable        |

### Environment Variables

| Variable            | Description       |
| ------------------- | ----------------- |
| `ETHERSCAN_API_KEY` | Etherscan API key |

## Examples

```sh
# USDC on Ethereum mainnet (via Etherscan)
get-abi get 1 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48

# USDC on Base
get-abi get 8453 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

# WETH via Blockscout
get-abi get 1 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 --blockscout-url https://eth.blockscout.com

# Raw JSON ABI output
get-abi get 1 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 --raw-abi

# JSON format (for piping / scripting)
get-abi get 1 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 --json
```

## Output

Default output uses viem's human-readable ABI format:

```
abi:
  - sig: function balanceOf(address account) view returns (uint256)
  - sig: function transfer(address to, uint256 amount) returns (bool)
  - sig: event Transfer(address indexed from, address indexed to, uint256 amount)
source: etherscan (chainId 1)
address: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48
chainId: "1"
```

## Output Formats

Built-in `--format` flag supports: `toon`, `json`, `yaml`, `md`, `jsonl`

```sh
get-abi get 1 0xA0b... --format json
```

## AI / MCP Integration

This CLI is built with [incur](https://github.com/wevm/incur) and supports:

```sh
# Register as an MCP server (for AI agents)
get-abi mcp add

# Print LLM-readable command manifest
get-abi --llms
```

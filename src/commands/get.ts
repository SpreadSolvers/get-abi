import { z } from "incur"
import type { Cli } from "incur"
import { formatAbi } from "abitype"
import { fetchAbiFromEtherscan } from "../api/etherscan.js"
import { fetchAbiFromBlockscout } from "../api/blockscout.js"

// ReturnType<typeof Cli.create> is Cli.Cli<{}, undefined, undefined>
type AnyCli = ReturnType<typeof Cli.create>

export function registerGetCommand(cli: AnyCli): void {
	cli.command("get", {
		description: "Fetch and format ABI for a verified contract",
		env: z.object({
			ETHERSCAN_API_KEY: z.string().optional().describe("Etherscan API key"),
		}),
		args: z.object({
			chainId: z.string().describe("Chain ID (e.g. 1, 8453, 42161)"),
			address: z.string().describe("Contract address (0x...)"),
		}),
		options: z.object({
			blockscoutUrl: z
				.string()
				.optional()
				.describe(
					"Blockscout instance base URL — uses Blockscout instead of Etherscan (e.g. https://eth.blockscout.com)",
				),
			rawAbi: z.boolean().optional().describe("Output only traditional JSON ABI format"),
		}),
		output: z.object({
			abi: z.array(z.record(z.string(), z.any())).describe("ABI entries"),
			source: z.string().describe("Data source used"),
			address: z.string(),
			chainId: z.string(),
		}),
		examples: [
			{
				args: { chainId: "1", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
				description: "USDC on Ethereum mainnet",
			},
			{
				args: { chainId: "8453", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
				description: "USDC on Base",
			},
			{
				args: { chainId: "1", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2" },
				options: { blockscoutUrl: "https://eth.blockscout.com" },
				description: "WETH on Ethereum via Blockscout",
			},
		],
		hint: "Tip: combine --raw-abi with --json for clean JSON ABI output",
		async run(c) {
			const { chainId, address } = c.args
			const { blockscoutUrl, rawAbi } = c.options
			const apiKey = c.env.ETHERSCAN_API_KEY

			const result = blockscoutUrl
				? await fetchAbiFromBlockscout(blockscoutUrl, address)
				: await fetchAbiFromEtherscan(chainId, address, apiKey)

			return {
				abi: rawAbi
					? [...result.abiJson]
					: formatAbi(result.abiJson).map((sig) => ({ sig })),
				source: result.source,
				address,
				chainId,
			}
		},
	})
}

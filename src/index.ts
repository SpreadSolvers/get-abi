#!/usr/bin/env node
import { Cli, z } from "incur"
import { formatAbi } from "abitype"
import type { Abi } from "abitype"

type EtherscanResponse = {
	status: string
	message: string
	result: string
}

const cli = Cli.create("get-abi", {
	description: "Fetch smart contract ABI from Etherscan or Blockscout",
})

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
		rawAbi: z
			.boolean()
			.optional()
			.describe(
				"Output traditional JSON ABI format instead of human-readable",
			),
	}),
	output: z.object({
		abi: z.array(z.record(z.string(), z.any())).describe("ABI entries"),
		source: z.string().describe("Data source used"),
		address: z.string(),
		chainId: z.string(),
	}),
	examples: [
		{
			args: {
				chainId: "1",
				address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
			},
			description: "USDC on Ethereum mainnet",
		},
		{
			args: {
				chainId: "8453",
				address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
			},
			description: "USDC on Base",
		},
		{
			args: {
				chainId: "1",
				address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
			},
			options: { blockscoutUrl: "https://eth.blockscout.com" },
			description: "WETH on Ethereum via Blockscout",
		},
	],
	async run(c) {
		const { chainId, address } = c.args
		const { blockscoutUrl, rawAbi } = c.options
		const apiKey = c.env.ETHERSCAN_API_KEY

		let abiJson: Abi
		let source: string

		if (blockscoutUrl) {
			const url = new URL("/api", blockscoutUrl)
			url.searchParams.set("module", "contract")
			url.searchParams.set("action", "getabi")
			url.searchParams.set("address", address)

			const res = await fetch(url.toString())
			if (!res.ok)
				throw new Error(`HTTP ${res.status}: ${res.statusText}`)

			const data = (await res.json()) as EtherscanResponse
			if (data.status !== "1")
				throw new Error(`Blockscout error: ${data.message}`)

			abiJson = JSON.parse(data.result) as Abi
			source = `blockscout (${blockscoutUrl})`
		} else {
			const url = new URL("https://api.etherscan.io/v2/api")
			url.searchParams.set("chainid", chainId)
			url.searchParams.set("module", "contract")
			url.searchParams.set("action", "getabi")
			url.searchParams.set("address", address)
			if (apiKey) url.searchParams.set("apikey", apiKey)

			const res = await fetch(url.toString())
			if (!res.ok)
				throw new Error(`HTTP ${res.status}: ${res.statusText}`)

			const data = (await res.json()) as EtherscanResponse
			if (data.status !== "1")
				throw new Error(
					`Etherscan error: ${data.result || data.message}`,
				)

			abiJson = JSON.parse(data.result) as Abi
			source = `etherscan (chainId ${chainId})`
		}

		return {
			abi: rawAbi
				? [...abiJson]
				: formatAbi(abiJson).map((sig) => ({ sig })),
			source,
			address,
			chainId,
		}
	},
})

cli.serve()

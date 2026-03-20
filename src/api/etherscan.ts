import type { Abi } from "abitype"
import type { EtherscanLikeResponse, FetchAbiResult } from "./types.js"

export async function fetchAbiFromEtherscan(
	chainId: string,
	address: string,
	apiKey?: string,
): Promise<FetchAbiResult> {
	const url = new URL("https://api.etherscan.io/v2/api")
	url.searchParams.set("chainid", chainId)
	url.searchParams.set("module", "contract")
	url.searchParams.set("action", "getabi")
	url.searchParams.set("address", address)
	if (apiKey) url.searchParams.set("apikey", apiKey)

	const res = await fetch(url.toString())
	if (!res.ok) throw new Error(`HTTP ${res.status.toString()}: ${res.statusText}`)

	const data = (await res.json()) as EtherscanLikeResponse
	if (data.status !== "1") throw new Error(`Etherscan error: ${data.result || data.message}`)

	return {
		abiJson: JSON.parse(data.result) as Abi,
		source: `etherscan (chainId ${chainId})`,
	}
}

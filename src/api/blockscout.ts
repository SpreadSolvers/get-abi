import type { Abi } from "abitype"
import type { EtherscanLikeResponse, FetchAbiResult } from "./types.js"

export async function fetchAbiFromBlockscout(
	blockscoutUrl: string,
	address: string,
): Promise<FetchAbiResult> {
	const url = new URL("/api", blockscoutUrl)
	url.searchParams.set("module", "contract")
	url.searchParams.set("action", "getabi")
	url.searchParams.set("address", address)

	const res = await fetch(url.toString())
	if (!res.ok) throw new Error(`HTTP ${res.status.toString()}: ${res.statusText}`)

	const data = (await res.json()) as EtherscanLikeResponse
	if (data.status !== "1") throw new Error(`Blockscout error: ${data.message}`)

	return {
		abiJson: JSON.parse(data.result) as Abi,
		source: `blockscout (${blockscoutUrl})`,
	}
}

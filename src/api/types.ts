import type { Abi } from "abitype"

export interface EtherscanLikeResponse {
	status: string
	message: string
	result: string
}

export interface FetchAbiResult {
	abiJson: Abi
	source: string
}

#!/usr/bin/env node
import { Cli } from "incur"
import { registerGetCommand } from "./commands/get.js"

const cli = Cli.create("get-abi", {
	description: "Fetch smart contract ABI from Etherscan or Blockscout",
})

registerGetCommand(cli)

void cli.serve()

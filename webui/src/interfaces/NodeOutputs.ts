export interface StringNodeOutput {
	plain?: string,
	pretty?: string,
	dot?: string,
}

export interface NodeOutputs {
	type?: string,
	result?: StringNodeOutput,
}

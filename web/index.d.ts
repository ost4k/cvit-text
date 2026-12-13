export type Opcode = ['equal' | 'delete' | 'insert' | 'replace', number, number, number, number];
export interface TextEngine {
    charOpcodes(a: string, b: string): Opcode[] | null;
    wordOpcodes(a: readonly string[], b: readonly string[]): Opcode[] | null;
    ratio(a: string, b: string): number | null;
}
export function createText(wasm?: BufferSource | WebAssembly.Module): Promise<TextEngine>;

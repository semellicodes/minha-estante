export interface CoverPicker {
  // Devolve null quando a pessoa fecha a galeria sem escolher.
  pick(): Promise<string | null>;
}

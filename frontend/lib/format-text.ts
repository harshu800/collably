const WORD = /[A-Za-zÀ-ÖØ-öø-ÿ]+/g;

export function formatDisplayText(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(WORD, (word) => {
    if (word.length <= 4 && word === word.toLocaleUpperCase()) return word;
    if (word !== word.toLocaleLowerCase() && word !== word.toLocaleUpperCase()) {
      return word;
    }
    const lower = word.toLocaleLowerCase();
    return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
  });
}

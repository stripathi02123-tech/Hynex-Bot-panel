export const BRAND_NAME = 'Hynexcloud Bot Panel'
export const BRAND_HOME = 'https://github.com/stripathi02123-tech/Hynex-Bot-panel'

export function displayBrand(name?: string | null) {
  const value = name?.trim()
  return value && value.toLowerCase() !== 'mechon' ? value : BRAND_NAME
}

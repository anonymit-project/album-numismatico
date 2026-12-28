/**
 * Posición medida de la moneda dentro de las fotografías con márgenes o texto editorial
 * (píxeles del archivo original, 2026-12-27). Las que no figuran ya ocupan todo el archivo.
 */
type CoinBox = { width: number; height: number; x: number; y: number; w: number; h: number };

const COIN_BOXES: Record<string, CoinBox> = {
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda1c_esp_n.jpg": { width: 862, height: 978, x: 52, y: 18, w: 764, h: 764 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/1cent_2_104.jpg": { width: 208, height: 208, x: 35, y: 35, w: 137, h: 138 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda2c_esp_n.jpg": { width: 916, height: 1094, x: 45, y: 13, w: 827, h: 827 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/2cent_2_104.jpg": { width: 208, height: 208, x: 30, y: 30, w: 149, h: 149 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda5c_esp_n.jpg": { width: 996, height: 1184, x: 22, y: 22, w: 942, h: 940 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/5cent_2_104.jpg": { width: 208, height: 208, x: 20, y: 20, w: 170, h: 169 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda10c_esp_n.jpg": { width: 928, height: 1136, x: 26, y: 24, w: 877, h: 877 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/10cent_2_104.jpg": { width: 208, height: 208, x: 26, y: 27, w: 158, h: 158 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda20c_esp_n.jpg": { width: 1004, height: 1178, x: 18, y: 8, w: 979, h: 968 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/20cent_2_104.jpg": { width: 208, height: 208, x: 16, y: 17, w: 176, h: 174 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda50c_esp_n.jpg": { width: 1074, height: 1266, x: 2, y: 8, w: 1065, h: 1068 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/50cent_2_104.jpg": { width: 208, height: 208, x: 8, y: 7, w: 193, h: 193 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda1e_b_n.jpg": { width: 2054, height: 1088, x: 49, y: 41, w: 1034, h: 1017 },
  "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda2e2_esp_n.jpg": { width: 2358, height: 1188, x: 3, y: 31, w: 1149, h: 1142 },
  "https://www.fnmt.es/documents/10179/30529/2022%2Bmoneda2E%2BElCano.jpg/9658acc4-9a9f-a1ee-3f4a-65f8ffa679c3?t=1670598298181": { width: 250, height: 300, x: 2, y: 28, w: 246, h: 250 },
  "https://www.fnmt.es/documents/10179/30529/2022%2Bmoneda%2B2E%2BGarajonay.jpg/0b0dabde-442a-faae-bfca-74c417e12414?t=1670597766660": { width: 250, height: 300, x: 2, y: 35, w: 246, h: 248 },
  "https://www.fnmt.es/documents/10179/30529/2023%2B-%2B2EuroPresidenciaEU.jpg/bbe354a2-7c25-2419-1301-881459d5fb8d?t=1700219989014": { width: 440, height: 458, x: 5, y: 11, w: 432, h: 431 },
  "https://www.fnmt.es/documents/10179/30529/2023%2Bmoneda2E%2BC%C3%A1ceres.jpg/840912f4-318c-70e4-5453-ad8ebf487118?t=1700206974495": { width: 839, height: 849, x: 11, y: 15, w: 811, h: 811 },
  "https://www.fnmt.es/documents/d/fnmt/2-anv-2025-salamanca-san-esteban": { width: 924, height: 924, x: 53, y: 44, w: 823, h: 820 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/151506/305989-000_100636.jpg#anverso": { width: 3000, height: 1560, x: 79, y: 100, w: 1327, h: 1340 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/151506/305989-000_100636.jpg#reverso": { width: 3000, height: 1560, x: 1544, y: 92, w: 1328, h: 1339 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130162/331976-000_100848.jpg#anverso": { width: 3000, height: 1584, x: 83, y: 78, w: 1407, h: 1406 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130162/331976-000_100848.jpg#reverso": { width: 3000, height: 1584, x: 1520, y: 94, w: 1407, h: 1406 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130171/331977-000_100850.jpg#anverso": { width: 3000, height: 1599, x: 69, y: 104, w: 1413, h: 1422 },
  "https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130171/331977-000_100850.jpg#reverso": { width: 3000, height: 1599, x: 1526, y: 98, w: 1406, h: 1419 },
};

/** Aire alrededor del canto, para no rozar el borde del marco. */
const MARGIN = 1.03;

export type ImageFraming = { width: string; height: string; left: string; top: string };

/** Coloca la imagen en un marco cuadrado para que la moneda lo llene, centrada y sin recortes. */
export function getCoinFraming(url: string): ImageFraming | null {
  const box = COIN_BOXES[url];
  if (!box) return null;
  const visible = Math.max(box.w, box.h) * MARGIN;
  const percent = (pixels: number) => `${((pixels / visible) * 100).toFixed(2)}%`;
  return {
    width: percent(box.width),
    height: percent(box.height),
    left: percent((visible - box.w) / 2 - box.x),
    top: percent((visible - box.h) / 2 - box.y),
  };
}

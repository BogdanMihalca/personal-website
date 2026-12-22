/**
 * Google Analytics loads a small picture from the Google of the visitor's own
 * country. A security policy takes no "google.*", and all 187 would make every
 * response some kilobytes longer, so here are Europe and the likeliest others.
 * Elsewhere that one picture stays blocked, and visits still count.
 */
const countries =
  "com ad at ba be bg ch com.cy cz de dk ee es fi fr gr hr hu ie is it li lt lu lv md me mk com.mt nl no pl pt ro rs se si sk co.uk com.ua com.tr cat ca com.mx com.br com.ar cl com.co com.au co.nz co.in co.jp co.kr com.sg com.hk com.tw co.id com.ph com.vn co.th com.my com.pk ae com.sa co.il com.eg co.za com.ng co.ke co.ma"
    .split(" ");

export const googleCountryHosts = countries.map(
  (ending) => `https://www.google.${ending}`
);

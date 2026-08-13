import type { Hero, HeroRole } from "./types";

/**
 * دیتای هیروهای ددلاک — لیست کامل هیروها (منبع اطلاعات: deadlock-api.com).
 * نقش هر هیرو بر اساس دسته‌بندی رایج کامیونیتی برای درفت (کری/ساپورت/اساسین/تنک/گنکر) است.
 *
 * نکته‌ی مهم درباره‌ی تصاویر:
 * تصاویر هیروها به‌جای فراخوانی مستقیم از CDN خارجی (که ممکن است برای
 * کاربران ایرانی فیلتر/کند/ناپایدار باشد) به‌صورت محلی در پوشه‌ی
 * public/images/heroes همین پروژه قرار گرفته‌اند (فرمت WebP، کیفیت بالا).
 * این یعنی تصاویر همیشه از سرور خودِ سایت لود می‌شوند و هیچ وابستگی به
 * سرویس خارجی یا مشکل ۴۰۴ / تحریم وجود نخواهد داشت.
 */

export const ROLE_LABELS: Record<HeroRole, string> = {
  carry: "کری",
  support: "ساپورت",
  assassin: "اساسین",
  tank: "تنک",
  ganker: "گنکر",
};

export const ROLE_ORDER: HeroRole[] = ["carry", "support", "assassin", "tank", "ganker"];

const A = "https://assets-bucket.deadlock-api.com/assets-api-res/images/heroes";

export const HEROES: Hero[] = [
  { id: 6, name: "Abrams", card: `${A}/bull_card.webp`, icon: `${A}/bull_mm.webp`, roles: ["tank", "ganker"], complexity: 1 },
  { id: 77, name: "Apollo", card: `${A}/fencer_card.webp`, icon: `${A}/fencer_mm.webp`, roles: ["assassin", "carry"], complexity: 2 },
  { id: 15, name: "Bebop", card: `${A}/bebop_card.webp`, icon: `${A}/bebop_mm.webp`, roles: ["support", "ganker"], complexity: 2 },
  { id: 72, name: "Billy", card: `${A}/punkgoat_card.webp`, icon: `${A}/punkgoat_mm.webp`, roles: ["assassin"], complexity: 3 },
  { id: 16, name: "Calico", card: `${A}/nano_card.webp`, icon: `${A}/nano_mm.webp`, roles: ["assassin", "ganker"], complexity: 2 },
  { id: 81, name: "Celeste", card: `${A}/unicorn_card.webp`, icon: `${A}/unicorn_mm.webp`, roles: ["support"], complexity: 2 },
  { id: 69, name: "Doorman", card: `${A}/doorman_card.webp`, icon: `${A}/doorman_mm.webp`, roles: ["support", "ganker"], complexity: 1 },
  { id: 64, name: "Drifter", card: `${A}/drifter_card.webp`, icon: `${A}/drifter_mm.webp`, roles: ["carry", "assassin"], complexity: 3 },
  { id: 11, name: "Dynamo", card: `${A}/sumo_card.webp`, icon: `${A}/sumo_mm.webp`, roles: ["support", "tank"], complexity: 2 },
  { id: 76, name: "Graves", card: `${A}/necro_card.webp`, icon: `${A}/necro_mm.webp`, roles: ["carry"], complexity: 2 },
  { id: 17, name: "Grey Talon", card: `${A}/archer_card.webp`, icon: `${A}/archer_mm.webp`, roles: ["carry"], complexity: 2 },
  { id: 13, name: "Haze", card: `${A}/haze_card.webp`, icon: `${A}/haze_mm.webp`, roles: ["carry", "assassin"], complexity: 1 },
  { id: 14, name: "Holliday", card: `${A}/astro_card.webp`, icon: `${A}/astro_mm.webp`, roles: ["ganker", "carry"], complexity: 3 },
  { id: 1, name: "Infernus", card: `${A}/inferno_card.webp`, icon: `${A}/inferno_mm.webp`, roles: ["carry"], complexity: 1 },
  { id: 20, name: "Ivy", card: `${A}/tengu_card.webp`, icon: `${A}/tengu_mm.webp`, roles: ["support"], complexity: 3 },
  { id: 12, name: "Kelvin", card: `${A}/kelvin_card.webp`, icon: `${A}/kelvin_mm.webp`, roles: ["support"], complexity: 2 },
  { id: 4, name: "Lady Geist", card: `${A}/spectre_card.webp`, icon: `${A}/spectre_mm.webp`, roles: ["carry"], complexity: 2 },
  { id: 31, name: "Lash", card: `${A}/lash_card.webp`, icon: `${A}/lash_mm.webp`, roles: ["assassin", "ganker"], complexity: 3 },
  { id: 8, name: "McGinnis", card: `${A}/engineer_card.webp`, icon: `${A}/engineer_mm.webp`, roles: ["tank", "support"], complexity: 1 },
  { id: 63, name: "Mina", card: `${A}/vampirebat_card.webp`, icon: `${A}/vampirebat_mm.webp`, roles: ["assassin"], complexity: 3 },
  { id: 52, name: "Mirage", card: `${A}/mirage_card.webp`, icon: `${A}/mirage_mm.webp`, roles: ["carry", "ganker"], complexity: 2 },
  { id: 18, name: "Mo & Krill", card: `${A}/digger_card.webp`, icon: `${A}/digger_mm.webp`, roles: ["tank", "ganker"], complexity: 3 },
  { id: 67, name: "Paige", card: `${A}/bookworm_card.webp`, icon: `${A}/bookworm_mm.webp`, roles: ["support"], complexity: 1 },
  { id: 10, name: "Paradox", card: `${A}/chrono_card.webp`, icon: `${A}/chrono_mm.webp`, roles: ["assassin", "ganker"], complexity: 3 },
  { id: 50, name: "Pocket", card: `${A}/synth_card.webp`, icon: `${A}/synth_mm.webp`, roles: ["assassin", "support"], complexity: 2 },
  // توجه: به درخواست صریح، Rem از دسته‌بندی «کری» خارج شده و فقط «ساپورت» است.
  { id: 79, name: "Rem", card: `${A}/familiar_card.webp`, icon: `${A}/familiar_mm.webp`, roles: ["support"], complexity: 3 },
  { id: 2, name: "Seven", card: `${A}/gigawatt_card.webp`, icon: `${A}/gigawatt_mm.webp`, roles: ["carry", "ganker"], complexity: 1 },
  { id: 19, name: "Shiv", card: `${A}/shiv_card.webp`, icon: `${A}/shiv_mm.webp`, roles: ["carry", "assassin"], complexity: 3 },
  { id: 80, name: "Silver", card: `${A}/werewolf_card.webp`, icon: `${A}/werewolf_mm.webp`, roles: ["tank", "ganker"], complexity: 1 },
  { id: 60, name: "Sinclair", card: `${A}/magician_card.webp`, icon: `${A}/magician_mm.webp`, roles: ["support", "ganker"], complexity: 4 },
  { id: 65, name: "Venator", card: `${A}/priest_card.webp`, icon: `${A}/priest_mm.webp`, roles: ["carry", "ganker"], complexity: 2 },
  { id: 66, name: "Victor", card: `${A}/frank_card.webp`, icon: `${A}/frank_mm.webp`, roles: ["tank", "ganker"], complexity: 2 },
  { id: 3, name: "Vindicta", card: `${A}/hornet_card.webp`, icon: `${A}/hornet_mm.webp`, roles: ["carry", "ganker"], complexity: 1 },
  { id: 35, name: "Viscous", card: `${A}/viscous_card.webp`, icon: `${A}/viscous_mm.webp`, roles: ["tank", "support"], complexity: 2 },
  { id: 58, name: "Vyper", card: `${A}/kali_card.webp`, icon: `${A}/kali_mm.webp`, roles: ["assassin"], complexity: 1 },
  { id: 25, name: "Warden", card: `${A}/warden_card.webp`, icon: `${A}/warden_mm.webp`, roles: ["tank", "ganker"], complexity: 2 },
  { id: 7, name: "Wraith", card: `${A}/wraith_card.webp`, icon: `${A}/wraith_mm.webp`, roles: ["carry", "assassin"], complexity: 1 },
  { id: 27, name: "Yamato", card: `${A}/yamato_card.webp`, icon: `${A}/yamato_mm.webp`, roles: ["assassin", "carry"], complexity: 3 },
];

export function getHeroById(id: number): Hero | undefined {
  return HEROES.find((h) => h.id === id);
}

import type { ListConfig } from "../../types/ListConfig";
import type { RankItem } from "../../types/RankTypes";
import type { YearList } from "../../types/YearList";

/**
 * Configuration for the 2026 list (copied from 2025)
 */
const config: ListConfig = {
  branding: {
    authorName: "Jenny & Jacob's",
    authorInitials: "JJ",
    authorLink: "https://jacobkrch.com",
    footerLinks: ["https://snaps.jacobkrch.com"]
  },
  meta: {
    title: "Top {n} {subject}",
    listSize: 10,
    subject: "Comic Series",
    subtitle: "Our Favorite Reads of {year}",
    year: 2026,
    pageTitle: "J&J's {year} Top Comics",
    shareTitle: "our favs from {year}"
  },
  content: {
    introText: "Jenny and I are back this year with 10 more new and ongoing series that rocked our socks.",
    headerLink: { text: "see more comic art we like at", linkText: "snaps", href: "https://snaps.jacobkrch.com" },
    expandPrompt: "{tap} to expand",
    reviewLabel: "J&J"
  },
  theme: {
    accentColor: "#5b8592"
  }
};

/**
 * The ranked items for 2026
 */
const SNAPS = "https://snaps.jacobkrch.com";

const items: RankItem[] = [
  {
    rank: 1,
    name: "Minor Arcana",
    category: "BOOM! Studios",
    attributions: [
      { label: "Writer", values: ["Jeff Lemire"], showOnCard: true },
      { label: "Artist", values: ["Jeff Lemire", "Letizia Cadonici"] },
      { label: "Colors", values: ["Patricio Delpeche"] },
      { label: "Letters", values: ["Steve Wands"] },
    ],
    cover_image: "/images/items/minor-arcana-19-cover.jpg",
    sample_images: [
      `${SNAPS}/images/minor-arcana/issue-20-1794166220-v2.jpg`,
      `${SNAPS}/images/minor-arcana/issue-20-1794165565.jpg`,
      `${SNAPS}/images/minor-arcana/issue-19-1791863635.jpg`,
      `${SNAPS}/images/minor-arcana/issue-19-1791743145.jpg`,
      `${SNAPS}/images/minor-arcana/issue-18-1788736869.jpg`,
      `${SNAPS}/images/minor-arcana/issue-18-1788736628.jpg`,
      `${SNAPS}/images/minor-arcana/issue-16-1783293873.jpg`,
      `${SNAPS}/images/minor-arcana/issue-15-1774730563.jpg`,
      `${SNAPS}/images/minor-arcana/issue-14-1771799033.jpg`,
    ],
    description: "Theresa, the daughter of a small-town “psychic” fraud, returns home to care for her ailing mother, however begrudgingly.\n\nBut when Theresa discovers that there may be more to the magic than she originally believed, she’ll find herself caught up in a town that desperately needs her help…",
    description_source: { name: "BOOM! Studios", link: "https://www.boom-studios.com/series/minor-arcana/" },
    review_comment: "Lemire is cooking with this story! And it's no surprise from, in my opinion, the greatest storyteller in the biz these days. We're sad moming it up with his signature small-town character dynamics. This arc develops the past, abandoned romance of the main character in a truly thoughtful way.\n\nAnd I should mention that I'm usually crushed when another artist takes over for Lemire on the odd issue of a series. But Cadonici really turned me around. I loved her work on this and Odin, and it's always a treat to see her in an issue here.",
    link: "https://www.boom-studios.com/series/minor-arcana/",
  },
  {
    rank: 2,
    name: "Just Brutal",
    category: "Ignition Press",
    attributions: [
      { label: "Writer", values: ["Dennis Hopeless"], showOnCard: true },
      { label: "Artist", values: ["Brahm Revel"] },
      { label: "Colors", values: ["Marissa Louise"] },
      { label: "Letters", values: ["Brahm Revel"] },
    ],
    cover_image: `${SNAPS}/data/covers/just-brutal/abfb661b87c6.jpg`,
    sample_images: [
      `${SNAPS}/images/just-brutal/issue-6-1789860252.jpg`,
      `${SNAPS}/images/just-brutal/issue-6-1789841228.jpg`,
      `${SNAPS}/images/just-brutal/issue-5-1786901695.jpg`,
      `${SNAPS}/images/just-brutal/issue-5-1786901541.jpg`,
      `${SNAPS}/images/just-brutal/issue-4-1783796023.jpg`,
      `${SNAPS}/images/just-brutal/issue-3-1779326609.jpg`,
      `${SNAPS}/images/just-brutal/issue-2-1774726746.jpg`,
    ],
    description: "Every family has problems – but the Savage Family has actual monsters.\n\nJordan Savage is a normal 16-year-old kid barely holding it together after his parents’ recent divorce. His twin sister Winter is his opposite in every way—including how she is coping with the changes in the Savage family’s lives.\n\nAnd those changes are bigger than they could even imagine. They are about to find out that the boring, bickering parents they’ve lived with this whole time are secretly ancient death-dealing barbarian warriors…",
    description_source: { name: "Penguin Random House", link: "https://www.penguinrandomhouse.com/books/841119/just-brutal-1-by-dennis-hopeless/" },
    review_comment: "This has my favorite depiction of a stepparent's relationship to their kids that I've ever encountered. I don't know that Hopeless meant for Gary to steal the spotlight (the other parents are basically demigods!) but man, give me 10 more series of Gary being Gary, please!",
    link: "https://www.penguinrandomhouse.com/books/841119/just-brutal-1-by-dennis-hopeless/",
  },
  {
    rank: 3,
    name: "Bleeding Hearts",
    category: "DC Comics/Vertigo",
    attributions: [
      { label: "Writer", values: ["Deniz Camp"], showOnCard: true },
      { label: "Artist", values: ["Stipan Morian"] },
      { label: "Colors", values: ["Matt Hollingsworth", "Stjepan Bartolić"] },
      { label: "Letters", values: ["Hassan Otsmane-Elhaou"] },
    ],
    cover_image: `${SNAPS}/data/covers/bleeding-hearts/fc5e77194c09.jpg`,
    sample_images: [
      `${SNAPS}/images/bleeding-hearts/issue-9-1794690093-v2.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-9-1794690026-v2.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-8-1791159122-v3.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-8-1791159081-v2.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-7-1786831169-v2.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-6-1783814155.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-3-1775931996.jpg`,
      `${SNAPS}/images/bleeding-hearts/issue-2-1773522336-v2.jpg`,
    ],
    description: "The zombies won—and 10 years after the fall of humanity, they’re the dominant form of life (or not-life) on Earth. They’ve developed their own cultural practices, their own language, their own society, all organized around hunting and devouring the few living humans unlucky enough to still be fighting for survival.\n\nMouse-Pokes-Golf-Ball-Through-Hole-In-Head (“Poke” for short) is a valued and beloved member of the Brain-Splashes-and-Sizzles-On-Hot-Rocks Horde of the Undead. With his brother-in-arm Mush, he’s happy to shamble along through the only world he can remember…until the day his heart mysteriously starts beating again.",
    description_source: { name: "Penguin Random House", link: "https://www.penguinrandomhouse.com/books/833492/bleeding-hearts-vol-1-out-break-by-deniz-camp" },
    review_comment: "Camp knows my heartstrings and how to pluck them. The sympathetic zombie trope has been done before, but Camp gives it fresh depth and emotion while still doing justice to the silliness of the genre. It's deceptively light at times, but keep some tissues handy.",
    link: "https://www.penguinrandomhouse.com/books/833492/bleeding-hearts-vol-1-out-break-by-deniz-camp",
  },
  {
    rank: 4,
    name: "Concrete: Stars Over Sand",
    category: "Dark Horse Comics",
    attributions: [
      { label: "Writer", values: ["Paul Chadwick"], showOnCard: true },
      { label: "Artist", values: ["Paul Chadwick"] },
    ],
    cover_image: `${SNAPS}/data/covers/concrete-stars-over-sand/dc3c854eb3e9.jpg`,
    sample_images: [
      `${SNAPS}/images/concrete-stars-over-sand/issue-5-1795977174.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-5-1795977248.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-4-1791663166.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-3-1788030630.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-2-1791663844.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-2-1785609082.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-1-1783294300.jpg`,
      `${SNAPS}/images/concrete-stars-over-sand/issue-1-1783290357.jpg`,
    ],
    description: "The Eisner, Harvey and Reuben Award-winning Concrete is back with a 5-part comics story of amnesia, wilderness, and suspense.\n\nConcrete has entered the desert and not come back. Larry and Maureen are frantic. …",
    description_source: { name: "Dark Horse Comics", link: "https://www.darkhorse.com/books/3003-953/concrete-stars-over-sand-tpb/" },
    review_comment: "I had no idea this would be Chadwick's final series until the last issue, but he ended so strong! I think this sits well beside his best work (though I've only read about a third of the full series so far. All very touching and effective for me).\n\nHe has a slow, biographical, realist kind of style that I don't get from any other creator. If you're not reading his personal essays at the end of each issue, you're missing out on some meaning. Cheers to an incredible career in comics!",
    link: "https://www.darkhorse.com/books/3003-953/concrete-stars-over-sand-tpb/",
  },
  {
    rank: 5,
    name: "Universal Monsters: The Bride of Frankenstein Lives",
    category: "Image Comics/Skybound",
    attributions: [
      { label: "Writer", values: ["Kelly Thompson"], showOnCard: true },
      { label: "Artist", values: ["Mattia De Iulis"] },
      { label: "Colors", values: ["Mattia De Iulis"] },
      { label: "Letters", values: ["Becca Carey"] },
    ],
    cover_image: `${SNAPS}/data/covers/universal-monsters-the-bride-of-frankenstein-lives/7829201a9eb8.jpg`,
    sample_images: [
      `${SNAPS}/images/universal-monsters-the-bride-of-frankenstein-lives/issue-3-1798323112-v2.jpg`,
      `${SNAPS}/images/universal-monsters-the-bride-of-frankenstein-lives/issue-3-1798323089-v2.jpg`,
      `${SNAPS}/images/bride-of-frankenstein-lives/issue-2-1795910402-v2.jpg`,
      `${SNAPS}/images/universal-monsters-the-bride-of-frankenstein-lives/issue-1-1793576050.jpg`,
    ],
    description: "Born in the heart of a thunderstorm, made of stolen flesh, electricity, and monstrous desperation—The Bride lives!\n\nWith no memory of her past or understanding of what she is, The Bride takes her first steps into this strange new world. With danger seemingly lurking around every corner, she must solve the mystery of where and who she came from…and discover what makes life worth living.",
    description_source: { name: "Skybound via Smash Pages", link: "https://smashpages.net/2026/07/01/kelly-thompson-mattia-de-iulis-reunite-for-universal-monsters-the-bride-of-frankenstein-lives/" },
    review_comment: "We've enjoyed all of the Universal Monsters series that have come out over the last few years, but this definitely takes the cake. I love the original Universal Frankenstein film, but Bride of Frankenstein was a miss for me: among its many faults, the Bride hardly makes an appearance despite the title!\n\nKelly Thompson makes that right here. We get a powerful, intimate tale about the aftermath of the Universal film and the Bride's journey to know herself and the grim society that produced her.",
    link: "https://smashpages.net/2026/07/01/kelly-thompson-mattia-de-iulis-reunite-for-universal-monsters-the-bride-of-frankenstein-lives/",
  },
  {
    rank: 6,
    name: "Crowbound",
    category: "Image Comics",
    attributions: [
      { label: "Writer", values: ["Jeff Lemire"], showOnCard: true },
      { label: "Artist", values: ["Dustin Nguyen"] },
      { label: "Letters", values: ["Steve Wands"] },
    ],
    cover_image: `${SNAPS}/data/covers/crowbound/0bc617ab89ca.jpg`,
    sample_images: [
      `${SNAPS}/images/crowbound/issue-4-1797750362.jpg`,
      `${SNAPS}/images/crowbound/issue-4-1797750283.jpg`,
      `${SNAPS}/images/crowbound/issue-3-1794759990.jpg`,
      `${SNAPS}/images/crowbound/issue-2-1791861043.jpg`,
      `${SNAPS}/images/crowbound/issue-2-1791735326.jpg`,
      `${SNAPS}/images/crowbound/issue-1-1788735586.jpg`,
      `${SNAPS}/images/crowbound/issue-1-1788734954.jpg`,
    ],
    description: "All is dark.\nBut all is not lost...\n\nRose isn't special. She works in the Factory just like everyone else—a dark, sprawling monolithic structure that runs along the coast and cuts the world in two. …the surreal, harrowing forces outside the Factory's walls—including a terrifying figure called the Scarecrow Queen, who has an offer: one last chance to save her daughter…\n\nPart post-apocalyptic neo-Western, part southern gothic, part dark fantasy, CROWBOUND spins a heart-wrenching and violent story about mortality…",
    description_source: { name: "Image Comics", link: "https://imagecomics.com/comics/releases/crowbound-1-cvr-a-dustin-nguyen-mr" },
    review_comment: "Lemire is sad again and we're back to moms. Love it! And he's working with Nguyen, who absolutely rocked with Lemire on Little Monsters. They're turning into a real dynamic duo.\n\nSide note: no one captures the furrowed brow of a Lemire character quite like Nguyen.",
    link: "https://imagecomics.com/comics/series/crowbound",
  },
  {
    rank: 7,
    name: "The Nice House by the Sea",
    category: "DC Comics/Vertigo",
    attributions: [
      { label: "Writer", values: ["James Tynion IV"], showOnCard: true },
      { label: "Artist", values: ["Álvaro Martínez Bueno"] },
      { label: "Colors", values: ["Jordie Bellaire"] },
      { label: "Letters", values: ["AndWorld Design"] },
    ],
    cover_image: `${SNAPS}/data/covers/the-nice-house-by-the-sea/470e1758fdfd.jpg`,
    sample_images: [
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-12-1792270915.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-12-1792270689.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-12-1792270818.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-11-1786902531.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-10-1781397240.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-9-1775981688.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-9-1775938587.jpg`,
      `${SNAPS}/images/the-nice-house-by-the-sea/issue-8-1772918924.jpg`,
    ],
    description: "Max has hand-picked her invitees. They’re all masters of their fields, titans of their industries — humanity’s best and brightest. Who better to carry on the torch of civilization after the world ends? But these house guests don’t know Max, nor do they know each other, and as it turns out, the offer to live forever in the ruins of an empty world might come with some unexpected pitfalls.",
    description_source: { name: "Penguin Random House", link: "https://www.penguin.com.au/books/the-nice-house-by-the-sea-vol-1-9781799500605" },
    review_comment: "This is kind of riding the coattails of the first volume, which was incredible. But after that breathtaking first part, we were dedicated to seeing it through. And Álvaro Martínez Bueno's art really ties the room together, as always.",
    link: "https://www.dc.com/comics/the-nice-house-by-the-sea-2024",
  },
  {
    rank: 8,
    name: "Odin",
    category: "Image Comics",
    attributions: [
      { label: "Writer", values: ["James Tynion IV", "Marguerite Bennett"], showOnCard: true },
      { label: "Artist", values: ["Letizia Cadonici"] },
      { label: "Colors", values: ["Jordie Bellaire"] },
      { label: "Letters", values: ["Tom Napolitano"] },
    ],
    cover_image: `${SNAPS}/data/covers/odin/b6fcfda3c698.jpg`,
    sample_images: [
      `${SNAPS}/images/odin/issue-5-1794690321.jpg`,
      `${SNAPS}/images/odin/issue-5-1794690245.jpg`,
      `${SNAPS}/images/odin/issue-4-1789263537.jpg`,
      `${SNAPS}/images/odin/issue-4-1789257808.jpg`,
      `${SNAPS}/images/odin/issue-3-1785019499.jpg`,
      `${SNAPS}/images/odin/issue-1-1779581382.jpg`,
    ],
    description: "Adela will do anything for the perfect story. Including going undercover with Neo Nazi punks headed to the frozen forests of Norway under the misbegotten belief that they can summon Odin and achieve their promised white destiny. But what awaits them in the woods is far older and stranger than any of them can comprehend. And no gods are coming to answer their prayers for help.",
    description_source: { name: "Image Comics", link: "https://imagecomics.com/comics/releases/odin-1-of-9" },
    review_comment: "A very Tynionian dark spiral of a story, centering on an especially malevolent depiction of Norse mythology. Tynion excels at creating these intense, imaginative (in this case mythological) story foundations. But then, instead of giving that his sole focus like many writers would, he spends all of his time building equally compelling characters and relationships.\n\nBennett is clearly building on that approach here. The personal touches are all the more impressive given how essentially terrible all but one of the main characters are in this series.",
    link: "https://imagecomics.com/comics/series/odin",
  },
  {
    rank: 9,
    name: "Mind MGMT: New & Improved",
    category: "Oni Press/Flux House",
    attributions: [
      { label: "Writer", values: ["Matt Kindt"], showOnCard: true },
      { label: "Artist", values: ["Matt Kindt"] },
      { label: "Colors", values: ["Matt Kindt"] },
    ],
    cover_image: `${SNAPS}/data/covers/mind-mgmt-new-improved/d88427fdbd88.jpg`,
    sample_images: [
      `${SNAPS}/images/mind-mgmt-new-improved/issue-6-1796585233.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-5-1794080366.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-5-1794079751.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-5-1794079652.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-4-1791159333.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-3-1788150719.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-3-1788114731.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-3-1788114551.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-2-1785094478.jpg`,
      `${SNAPS}/images/mind-mgmt-new-improved/issue-1-1782605083.jpg`,
    ],
    description: "Ten years ago, the extra-governmental agency known as Mind Management exploded in a barrage of bullets and brain matter. Those that survived have gone underground—forging new lives with unremarkable identities and falsified pasts to obfuscate the strange abilities that once made them highly prized assets in the global war for psychic control.\n\nNow, two investigators—Detective Delphi and Detective Swon—have found themselves at the center of an unexpected puzzle. …Someone is killing former Mind Management agents in improbable and arcane ways…",
    description_source: { name: "Penguin Random House", link: "https://www.penguin.com.au/books/mind-mgmt-new-and-improved-vol-1-9798894884103" },
    review_comment: "We haven't read much by Matt Kindt, nor did we know the earlier installments of this story, but that didn't hold us back. The tone and texture of both the writing AND the art are spot on here. We'll be going through more of Kindt's work after this.",
    link: "https://www.penguin.com.au/books/mind-mgmt-new-and-improved-vol-1-9798894884103",
  },
  {
    rank: 10,
    name: "The Shaolin Cowboy: Staying A.I. Live",
    category: "Dark Horse Comics",
    attributions: [
      { label: "Writer", values: ["Geof Darrow"], showOnCard: true },
      { label: "Artist", values: ["Geof Darrow"] },
      { label: "Colors", values: ["Ian Herring"] },
      { label: "Letters", values: ["Nate Piekos"] },
    ],
    cover_image: `${SNAPS}/data/covers/the-shaolin-cowboy-staying-a-i-live/957eb60d046a.jpg`,
    sample_images: [
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-4-1794165273.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-3-1790535160.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-3-1790535112.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-2-1786832752.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-2-1786832600.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-1-1785620257.jpg`,
      `${SNAPS}/images/the-shaolin-cowboy-staying-a-i-live/issue-1-1785616450.jpg`,
    ],
    description: "The Shaolin Cowboy faces an icy reception when he leaves his wasteland retreat on a mission of mercy, following the considered consul of a desert swallow and a horned toad, both endangered species. But none as endangered as the wandering ex monk becomes, once again because in this typical AMERIGUNN small town he learns euthanASIA is the new import duty on foreign imports!!!\n\nFilibustering words and pictures by Geof Darrow.",
    description_source: { name: "Dark Horse Comics", link: "https://www.darkhorse.com/comics/3019-114/shaolin-cowboy-staying-ailive-1/" },
    review_comment: "This was actually the first time I noticed how politically left Darrow is. I wonder if I'm alone? But it was a lot of fun and (per usual) very gross and weird as well.",
    link: "https://www.darkhorse.com/comics/3019-114/shaolin-cowboy-staying-ailive-1/",
  },
];

export default { config, items } satisfies YearList;

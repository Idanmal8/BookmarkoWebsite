/**
 * Idan's Amazon picks, rendered at `/idan/picks` (`PicksPage.vue`).
 *
 * To add a pick: find the product's ASIN (the 10 characters after `/dp/` in any
 * Amazon URL), drop a cover into `public/links/covers/`, and add an entry below.
 * The affiliate tag is added for you by `amazonUrl()`.
 *
 * Amazon's Operating Agreement: do NOT hardcode prices or Amazon-hosted images
 * here. Covers come from Open Library (free to reuse) and are self-hosted.
 */

export const AMAZON_TAG = 'bookmarkostor-20'

export function amazonUrl(asin: string) {
  return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`
}

export interface Pick {
  asin: string
  title: string
  author: string
  /** File in `public/links/covers/`. */
  cover: string
  /** One line under the title. TODO(Idan): swap these for your own take; "why I love it" sells. */
  note: string
  /** Small chip on the cover, e.g. Kindle / Audible. */
  format?: string
  /**
   * Genre filter buttons at the top of the page are built from these, so a new
   * word here creates a new button. Keep the spelling consistent ('Sci-fi', not
   * 'SciFi') or the same genre shows up twice.
   */
  genres: string[]
}

export interface Shelf {
  id: string
  title: string
  subtitle?: string
  picks: Pick[]
}

export const shelves: Shelf[] = [
  {
    id: 'red-rising',
    title: 'The Red Rising saga',
    subtitle: 'Pierce Brown. Start here, thank me later.',
    picks: [
      { asin: '034553980X', title: 'Red Rising', author: 'Pierce Brown', cover: 'red-rising.jpg', note: 'Book 1. A miner on Mars infiltrates the ruling Golds.', genres: ['Sci-fi'] },
      { asin: 'B00R6OOUV8', title: 'Golden Son', author: 'Pierce Brown', cover: 'golden-son.jpg', note: 'Book 2. The war gets bigger.', format: 'Audible', genres: ['Sci-fi'] },
      { asin: '0345539869', title: 'Morning Star', author: 'Pierce Brown', cover: 'morning-star.jpg', note: "Book 3. The trilogy's finale.", genres: ['Sci-fi'] },
      { asin: '0425285936', title: 'Iron Gold', author: 'Pierce Brown', cover: 'iron-gold.jpg', note: 'Book 4. Ten years on, the Republic Darrow built is cracking.', genres: ['Sci-fi'] },
      { asin: '0425285944', title: 'Dark Age', author: 'Pierce Brown', cover: 'dark-age.jpg', note: 'Book 5. War on Mercury, chaos on Luna.', genres: ['Sci-fi'] },
      { asin: '0425285979', title: 'Light Bringer', author: 'Pierce Brown', cover: 'light-bringer.jpg', note: 'Book 6. The latest. Red God, the finale, is still to come.', genres: ['Sci-fi'] },
      { asin: '0593871529', title: 'Red Rising: Deluxe Edition', author: 'Pierce Brown', cover: 'red-rising.jpg', note: 'The collector’s edition of book 1, in a slipcase.', format: 'Deluxe', genres: ['Sci-fi'] },
    ],
  },
  {
    id: 'empire-of-the-vampire',
    title: 'Empire of the Vampire',
    subtitle: 'Jay Kristoff. Dark, bloody, and gorgeous.',
    picks: [
      { asin: '1250245281', title: 'Empire of the Vampire', author: 'Jay Kristoff', cover: 'empire-of-the-vampire.jpg', note: 'Book 1. The last silversaint tells his story to a vampire historian.', genres: ['Fantasy'] },
      { asin: '1250245338', title: 'Empire of the Damned', author: 'Jay Kristoff', cover: 'empire-of-the-damned.jpg', note: 'Book 2. Gabriel races to end the endless night.', genres: ['Fantasy'] },
      { asin: '1250245370', title: 'Empire of the Dawn', author: 'Jay Kristoff', cover: 'empire-of-the-dawn.jpg', note: "Book 3. The trilogy's finale.", genres: ['Fantasy'] },
    ],
  },
  {
    id: 'farseer',
    title: 'The Farseer trilogy',
    subtitle: 'Robin Hobb. Where the Realm of the Elderlings begins.',
    picks: [
      { asin: '055357339X', title: "Assassin's Apprentice", author: 'Robin Hobb', cover: 'assassins-apprentice.jpg', note: "Book 1. A royal bastard is trained as the king's assassin.", genres: ['Fantasy'] },
      { asin: '0553573411', title: 'Royal Assassin', author: 'Robin Hobb', cover: 'royal-assassin.jpg', note: 'Book 2. Fitz serves a kingdom under siege.', genres: ['Fantasy'] },
      { asin: '0553565699', title: "Assassin's Quest", author: 'Robin Hobb', cover: 'assassins-quest.jpg', note: 'Book 3. Fitz sets out alone to find his lost king.', genres: ['Fantasy'] },
    ],
  },
  {
    id: 'tawny-man',
    title: 'The Tawny Man trilogy',
    subtitle: 'Robin Hobb. Fitz and the Fool, fifteen years later. Read Farseer first.',
    picks: [
      { asin: '0553582445', title: "Fool's Errand", author: 'Robin Hobb', cover: 'fools-errand.jpg', note: 'Book 1. Fitz is pulled back to court to find a missing prince.', genres: ['Fantasy'] },
      { asin: '0553582453', title: 'Golden Fool', author: 'Robin Hobb', cover: 'golden-fool.jpg', note: "Book 2. A royal betrothal hinges on a dragon's head.", genres: ['Fantasy'] },
      { asin: '0553582461', title: "Fool's Fate", author: 'Robin Hobb', cover: 'fools-fate.jpg', note: 'Book 3. The hunt for the dragon Icefyre, and the end of the road.', genres: ['Fantasy'] },
    ],
  },
  {
    id: 'murakami',
    title: 'The Murakami corner',
    subtitle: 'Strange, quiet, impossible to forget.',
    picks: [
      { asin: 'B000FC2ROU', title: 'Kafka on the Shore', author: 'Haruki Murakami', cover: 'kafka-on-the-shore.jpg', note: 'A runaway teen and an old man who talks to cats.', format: 'Kindle', genres: ['Literary'] },
      { asin: 'B003XT603Q', title: 'Norwegian Wood', author: 'Haruki Murakami', cover: 'norwegian-wood.jpg', note: 'His most grounded love story.', format: 'Kindle', genres: ['Literary'] },
      { asin: 'B0CW1FLGJV', title: 'The City and Its Uncertain Walls', author: 'Haruki Murakami', cover: 'city-uncertain-walls.jpg', note: 'His newest: a walled town and a lost first love.', format: 'Kindle', genres: ['Literary'] },
    ],
  },
  {
    id: 'thrillers',
    title: "Can't-put-down thrillers",
    subtitle: 'Clear your evening first.',
    picks: [
      { asin: '125030170X', title: 'The Silent Patient', author: 'Alex Michaelides', cover: 'silent-patient.jpg', note: 'She shot her husband, then never spoke again.', genres: ['Thriller'] },
      { asin: '059318324X', title: 'The Only One Left', author: 'Riley Sager', cover: 'only-one-left.jpg', note: 'A caretaker, an old murder case, a house on a cliff.', genres: ['Thriller'] },
    ],
  },
  {
    id: 'dcc',
    title: 'Dungeon Crawler Carl',
    subtitle: 'Matt Dinniman. For when you need to laugh out loud.',
    picks: [
      { asin: 'B08BKGYQXW', title: 'Dungeon Crawler Carl', author: 'Matt Dinniman', cover: 'dungeon-crawler-carl.jpg', note: "Book 1. Earth's gone. Survive the dungeon, live on TV.", format: 'Kindle', genres: ['Fantasy', 'Funny'] },
      { asin: '0593820266', title: "Carl's Doomsday Scenario", author: 'Matt Dinniman', cover: 'dcc-2-carls-doomsday-scenario.jpg', note: 'Book 2. Deeper floors, nastier sponsors.', genres: ['Fantasy', 'Funny'] },
      { asin: '0593820282', title: "The Dungeon Anarchist's Cookbook", author: 'Matt Dinniman', cover: 'dcc-3-dungeon-anarchists-cookbook.jpg', note: 'Book 3. The train floor. Carl builds a lot of bombs.', genres: ['Fantasy', 'Funny'] },
      { asin: '0593955978', title: 'The Gate of the Feral Gods', author: 'Matt Dinniman', cover: 'dcc-4-gate-of-the-feral-gods.jpg', note: 'Book 4. The gods join the game.', genres: ['Fantasy', 'Funny'] },
      { asin: '0593955994', title: "The Butcher's Masquerade", author: 'Matt Dinniman', cover: 'dcc-5-butchers-masquerade.jpg', note: 'Book 5. A hunting floor where the crawlers are the prey.', genres: ['Fantasy', 'Funny'] },
      { asin: '059395601X', title: 'The Eye of the Bedlam Bride', author: 'Matt Dinniman', cover: 'dcc-6-eye-of-the-bedlam-bride.jpg', note: 'Book 6. New floor, new rules, same Carl.', genres: ['Fantasy', 'Funny'] },
      { asin: 'B0F74CH248', title: 'This Inevitable Ruin', author: 'Matt Dinniman', cover: 'dcc-7-this-inevitable-ruin.jpg', note: 'Book 7. Carl takes the fight to the people running the show.', genres: ['Fantasy', 'Funny'] },
      { asin: 'B0FY26HLTD', title: 'A Parade of Horribles', author: 'Matt Dinniman', cover: 'dcc-8-a-parade-of-horribles.jpg', note: 'Book 8. The newest one.', genres: ['Fantasy', 'Funny'] },
    ],
  },
]

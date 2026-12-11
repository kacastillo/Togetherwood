import { game } from './engine.js';

export const SPECIES = ['human', 'cat', 'rabbit', 'fox'] as const;
export type Species = typeof SPECIES[number];

export const TONES = ['porcelain', 'peach', 'almond', 'cocoa'] as const;
export type Tone = typeof TONES[number];

export const OUTFITS = ['sage', 'apricot', 'lavender', 'cream'] as const;
export type Outfit = typeof OUTFITS[number];

export type CharacterProfile = {
    species: Species;
    tone: Tone;
    outfit: Outfit;
    firstVisitComplete: boolean;
};

export const DEFAULT_PROFILE: CharacterProfile = {
    species: 'human',
    tone: 'peach',
    outfit: 'sage',
    firstVisitComplete: false,
};

export const SPECIES_LABELS: Record<Species, string> = {
    human: 'Human',
    cat: 'Cat',
    rabbit: 'Rabbit',
    fox: 'Fox',
};

export const TONE_LABELS: Record<Tone, string> = {
    porcelain: 'Porcelain',
    peach: 'Peach',
    almond: 'Almond',
    cocoa: 'Cocoa',
};

export const OUTFIT_LABELS: Record<Outfit, string> = {
    sage: 'Greenhouse Cozy',
    apricot: 'Sunset Vibes',
    lavender: 'Magical Mood',
    cream: 'Cozy Critter',
};

export const PALETTE = {
    moss: '#6B8E23',
    sage: '#A9BA7D',
    stone: '#8F9779',
    bark: '#70543E',
    apricot: '#EFA96C',
    blush: '#F7C8B2',
    lavender: '#C2A4D8',
    plum: '#6F4C7B',
    chestnut: '#8B5E3C',
    honey: '#D8A15B',
    cream: '#F9F6F0',
    linen: '#F5EBDD',
    cocoa: '#A67B5B',
    ember: '#E74C3C',
    darkSoil: '#3C2F2F',
    butter: '#FFF7B3',
};

export const TONE_COLORS: Record<Tone, string> = {
    porcelain: '#F8E4DA',
    peach: '#EBC4B1',
    almond: '#C99872',
    cocoa: '#7A533E',
};

export const OUTFIT_COLORS: Record<Outfit, string> = {
    sage: PALETTE.sage,
    apricot: PALETTE.apricot,
    lavender: PALETTE.lavender,
    cream: PALETTE.cream,
};

const SAVE_KEY = 'character-profile';

export function loadProfile(): CharacterProfile | null
{
    return game.save.read<CharacterProfile | null>(SAVE_KEY, null);
}

export function getProfile(): CharacterProfile
{
    return loadProfile() ?? DEFAULT_PROFILE;
}

export function hasCharacter(): boolean
{
    const profile = loadProfile();
    return !!profile?.firstVisitComplete;
}

export function saveProfile(profile: CharacterProfile): void
{
    game.save.write(SAVE_KEY, profile);
}

export function clearProfile(): void
{
    game.save.remove(SAVE_KEY);
}

export function textureFor(profile: CharacterProfile): string
{
    return `villager-${profile.species}-${profile.tone}-${profile.outfit}`;
}

export function nextIn<T extends readonly string[]>(items: T, value: T[number], step: 1 | -1): T[number]
{
    const index = items.indexOf(value);
    const next = (index + step + items.length) % items.length;
    return items[next];
}

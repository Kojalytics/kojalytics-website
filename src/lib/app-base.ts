// The 14 Koja apps' fixed facts (names, colours, the program each replaces), without their page copy: small enough for
// client components (the app launcher in the header). The page copy joins them in src/lib/apps.ts.

export type AppGroup = "Foto & Design" | "Video & Audio" | "Büro & Technik";

export type AppBase = {
  slug: string;
  /**
   * The app's name on the website, in running text and wherever a picture can't stand: "Koja Write". Where a name is
   * shown as a label (tiles, headings, lists) the site sets it as the K mark followed by `word`: <AppName />.
   */
  name: string;
  /** The plain word after the K mark: "Write". */
  word: string;
  /**
   * What the app calls itself in its own window, in the launcher and in the emails about them: "Koja Write". The
   * website names are for the website only (owner decision, Dec 2026); the apps were not renamed.
   */
  launcherName: string;
  upstream: string;
  group: AppGroup;
  color: string;
  /** The product people search an alternative for, with its owner for the trademark note. */
  familiar: { product: string; owner: string };
};

// Order of the apps everywhere on the site (owner's choice): Write, Tables, Present, Mail, PDF, Photo, Video, then the rest.
export const BASE: AppBase[] = [
  { slug: "word-koja", name: "Koja Write", word: "Write", launcherName: "WordKoja", upstream: "WordCraft", group: "Büro & Technik", color: "#3c5bdc", familiar: { product: "Microsoft Word", owner: "Microsoft Corporation" } },
  { slug: "grid-koja", name: "Koja Tables", word: "Tables", launcherName: "GridKoja", upstream: "GridCraft", group: "Büro & Technik", color: "#1d9d54", familiar: { product: "Microsoft Excel", owner: "Microsoft Corporation" } },
  { slug: "deck-koja", name: "Koja Present", word: "Present", launcherName: "DeckKoja", upstream: "DeckCraft", group: "Büro & Technik", color: "#ef641b", familiar: { product: "Microsoft PowerPoint", owner: "Microsoft Corporation" } },
  { slug: "mail-koja", name: "Koja Mail", word: "Mail", launcherName: "Koja Mail", upstream: "MailCraft", group: "Büro & Technik", color: "#179dc9", familiar: { product: "Microsoft Outlook", owner: "Microsoft Corporation" } },
  { slug: "pdf-koja", name: "Koja PDF", word: "PDF", launcherName: "PdfKoja", upstream: "PdfCraft", group: "Büro & Technik", color: "#11a58a", familiar: { product: "Adobe Acrobat", owner: "Adobe Inc." } },
  { slug: "photo-koja", name: "Koja Photo", word: "Photo", launcherName: "PhotoKoja", upstream: "PhotoCraft", group: "Foto & Design", color: "#2f7bf5", familiar: { product: "Photoshop", owner: "Adobe Inc." } },
  { slug: "film-koja", name: "Koja Video", word: "Video", launcherName: "FilmKoja", upstream: "FilmCraft", group: "Video & Audio", color: "#8a5cf6", familiar: { product: "Premiere Pro", owner: "Adobe Inc." } },
  { slug: "sound-koja", name: "Koja Audio", word: "Audio", launcherName: "SoundKoja", upstream: "SoundCraft", group: "Video & Audio", color: "#2fa8c0", familiar: { product: "Pro Tools", owner: "Avid Technology, Inc." } },
  { slug: "design-koja", name: "Koja Layout", word: "Layout", launcherName: "DesignKoja", upstream: "DesignCraft", group: "Foto & Design", color: "#7ab51b", familiar: { product: "InDesign", owner: "Adobe Inc." } },
  { slug: "fig-koja", name: "Koja Interface", word: "Interface", launcherName: "FigKoja", upstream: "FigCraft", group: "Foto & Design", color: "#02c98a", familiar: { product: "Figma", owner: "Figma, Inc." } },
  { slug: "vector-koja", name: "Koja Vector", word: "Vector", launcherName: "VectorKoja", upstream: "VectorCraft", group: "Foto & Design", color: "#e7573e", familiar: { product: "Illustrator", owner: "Adobe Inc." } },
  { slug: "light-koja", name: "Koja RAW", word: "RAW", launcherName: "LightKoja", upstream: "LightCraft", group: "Foto & Design", color: "#f3a617", familiar: { product: "Lightroom", owner: "Adobe Inc." } },
  { slug: "effect-koja", name: "Koja Motion", word: "Motion", launcherName: "EffectKoja", upstream: "EffectCraft", group: "Video & Audio", color: "#e03690", familiar: { product: "After Effects", owner: "Adobe Inc." } },
  { slug: "cad-koja", name: "Koja CAD", word: "CAD", launcherName: "CADKoja", upstream: "CADCraft", group: "Büro & Technik", color: "#13a4c7", familiar: { product: "AutoCAD", owner: "Autodesk, Inc." } },
];

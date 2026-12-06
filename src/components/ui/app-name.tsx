/**
 * An app's name as the website shows it wherever a name is a label (tiles, headings, lists): the K mark of the Koja
 * Office box followed by the app's plain word, "K Write". Screen readers, search engines and copy-and-paste get the
 * name in words ("Koja Write"): the word "Koja" is the mark's own text, pushed out of its box (image replacement).
 *
 * The mark is a CSS background (.kmark in globals.css), one small file for every name on the page, sized in em so it
 * follows the text: as tall as a capital letter, standing on the baseline. `onDark` switches to the light mark.
 * In running text and in page titles write the name out instead: app.name.
 */
export function AppName({ word, onDark = false, className = "" }: { word: string; onDark?: boolean; className?: string }) {
  return (
    <span className={`kname ${onDark ? "kname--light" : ""} ${className}`}>
      <span className="kmark">Koja </span>
      {word}
    </span>
  );
}

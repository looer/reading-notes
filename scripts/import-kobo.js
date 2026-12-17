// Copies new and updated annotation files from a connected Kobo into data/<ANNOTATIONS_DIR>.
//
//   npm run import                 # from the default Kobo mount point
//   npm run import -- /some/dir    # from another folder
//   npm run import -- --dry-run    # only show what would change
//
// The Kobo writes one .epub.annot file per sideloaded book in "Digital Editions/Annotations".

import fs from "node:fs/promises"
import path from "node:path"

const DEFAULT_SOURCE = "/Volumes/KOBOeReader/Digital Editions/Annotations"

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const source =
  args.find((arg) => !arg.startsWith("--")) ||
  process.env.KOBO_ANNOTATIONS_DIR ||
  DEFAULT_SOURCE
const destination = path.resolve(
  "data",
  process.env.ANNOTATIONS_DIR || "annotations"
)

/** Drops download-site suffixes such as " - libgen.li" and a dangling " - " */
function cleanName(fileName) {
  return fileName
    .replace(/ - libgen\.[a-z]+(?=\.epub\.annot$)/i, "")
    .replace(/ - (?=\.epub\.annot$)/, "")
}

async function main() {
  let files
  try {
    files = (await fs.readdir(source)).filter(
      (file) => file.endsWith(".epub.annot") && !file.startsWith("._")
    )
  } catch {
    console.error(`Cannot read ${source}`)
    console.error("Is the Kobo connected? You can also pass a folder: npm run import -- <folder>")
    process.exit(1)
  }

  await fs.mkdir(destination, { recursive: true })

  const added = []
  const updated = []
  let unchanged = 0
  const seen = new Map()

  for (const file of files.sort()) {
    const name = cleanName(file)
    if (seen.has(name)) {
      console.warn(`Skipping "${file}": same name as "${seen.get(name)}" once cleaned`)
      continue
    }
    seen.set(name, file)

    const content = await fs.readFile(path.join(source, file))
    const target = path.join(destination, name)
    const existing = await fs.readFile(target).catch(() => null)

    if (existing?.equals(content)) {
      unchanged++
      continue
    }
    ;(existing ? updated : added).push(name)
    if (!dryRun) await fs.writeFile(target, content)
  }

  const verb = dryRun ? "Would import" : "Imported"
  for (const name of added) console.log(`  + ${name}`)
  for (const name of updated) console.log(`  ~ ${name}`)
  console.log(
    `${verb} ${added.length} new and ${updated.length} updated books ` +
      `(${unchanged} unchanged) into ${path.relative(process.cwd(), destination)}`
  )
}

main()

# Reading Notes

A simple application to manage and display book annotations.

## Why

I love reading books. I own a kobo and have many epub books. I usually highlight passages that I like but until now it has not being easy to consult them.

This is a simple app to read book annotations.

![Screenshot](./public/ReadingNotes.jpeg)

## Features
- Parse and display book annotations
- Clean and simple paper-like interface
- Sort and search books by date, title, author, and number of annotations
- Full-text search across all your notes
- Favorites, saved on your device
- Mobile friendly, installable as an app and readable offline

## Tech Stack
- Nuxt 4
- TailwindCSS 4
- DaisyUI 5

## Setup

1. Clone the repository:
```bash
git clone https://github.com/looer/reading-notes.git
cd reading-notes
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm start
```

## Using Your Own Annotations

Connect your Kobo via USB and run:

```bash
npm run import
```

It copies new and updated `.epub.annot` files from `Digital Editions/Annotations` on the Kobo into `data/annotations`, cleaning up file names (e.g. ` - libgen.li` suffixes). Use `npm run import -- --dry-run` to preview the changes, or `npm run import -- <folder>` to import from another folder.

## Sample Data
The `data/annotations` directory contains my annotations to demonstrate the application's functionality.

## Project Structure
- `app/`: Application source code
- `data/`: Annotation files
  - `annotations/`: Your annotations 
// Keeps the `excerpt` written in a file's front matter. @nuxt/content v2's markdown transformer returns the front matter and then
// sets `excerpt` to the text before a `<!--more-->` marker, which no file here uses, so every front-matter excerpt became undefined:
// story pages had an empty lead, the /about/impact cards and news pages had no summary, and news pages an empty meta description
// (found 12 December 2026). Before parsing, this renames the top-level `excerpt:` key in the front matter so the transformer's own
// YAML parser reads it under another name; after parsing it moves the value back to `excerpt`. The content files are not changed.
const TEMP_KEY = 'frontMatterExcerpt'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('content:file:beforeParse', (file: any) => {
    if (typeof file?.body !== 'string' || !file._id?.endsWith('.md') || !file.body.startsWith('---\n')) return
    const end = file.body.indexOf('\n---', 4)
    if (end === -1) return
    const frontMatter = file.body.slice(0, end).replace(/^excerpt:/m, `${TEMP_KEY}:`)
    file.body = frontMatter + file.body.slice(end)
  })
  nitroApp.hooks.hook('content:file:afterParse', (content: any) => {
    if (!content || !(TEMP_KEY in content)) return
    content.excerpt = content[TEMP_KEY]
    delete content[TEMP_KEY]
  })
})

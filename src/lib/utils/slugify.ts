// slugify turns an activity name into the URL segment of its page, e.g. "Calcio a 5" into "calcio-a-5"
export default function slugify(name: string): string {
  return name.toLocaleLowerCase().trim().replace(/\s+/g, '-')
}

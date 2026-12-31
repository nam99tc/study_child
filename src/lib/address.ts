/** Children from class 3 up are "em"; "bé" is for the little ones. Leaves "bé" meaning small alone, as in "bé hơn". */
export const toOlder = (t: string) => t.replace(/(^|[\s"“(])([Bb])é(?=[\s,.!?:]|$)(?! (?:hơn|nhất|đến lớn))/g, (_, before: string, b: string) => `${before}${b === 'B' ? 'E' : 'e'}m`);
/** First course id, in either subject, whose children are spoken to as "em". */
export const OLDER = 4;
let playing = 0;
export const speakTo = (course: number) => { playing = course; };
/** Age 5 and class 1: they can not read yet, so the app speaks more and asks less twice. */
export const isLittle = () => playing > 0 && playing < 3;
/** A line of the app itself, for the child who is playing now. */
export const you = (t: string) => (playing >= OLDER ? toOlder(t) : t);

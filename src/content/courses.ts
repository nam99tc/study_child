import type { CourseId, StageId } from './types';

interface Chapter { name: string; ids: string[] }
export interface Course { id: CourseId; name: string; age: string; icon: string; scene: StageId; chapters: Chapter[] }

/** The whole programme in teaching order. A station that is not written yet is simply not shown. */
export const PLAN: Course[] = [
  { id: 1, name: 'Những từ đầu tiên', age: '5 tuổi', icon: 'hatching-chick', scene: 1, chapters: [
    { name: 'Xin chào', ids: ['hello', 'colours', 'numbers', 'animals'] },
    { name: 'Vui chơi', ids: ['food', 's1-toys', 's1-body', 's1-feelings'] }] },
  { id: 2, name: 'Chữ cái và câu ngắn', age: 'Lớp 1', icon: 'input-latin-uppercase', scene: 1, chapters: [
    { name: 'Chữ cái đầu tiên', ids: ['s1-numbers-to-ten', 'letters-a-h', 'classroom-actions', 's1-clothes'] },
    { name: 'Ra ngoài chơi', ids: ['s1-fruit', 's1-more-animals', 'letters-i-p', 's1-transport'] },
    { name: 'Thế giới của bé', ids: ['shapes', 'toys', 'family', 'at-home'] }] },
  { id: 3, name: 'Em đọc được câu', age: 'Lớp 2', icon: 'open-book', scene: 2, chapters: [
    { name: 'Em làm được', ids: ['letters-q-z', 'likes', 'can', 'first-words'] },
    { name: 'Em có gì', ids: ['school-things', 'numbers-11-20', 'opposites', 'have-got'] },
    { name: 'Mỗi ngày một vui', ids: ['wild-animals', 'wearing', 'days', 'weather-report'] }] },
  { id: 4, name: 'Trường em, nhà em', age: 'Lớp 3', icon: 'school', scene: 2, chapters: [
    { name: 'Trường của em', ids: ['my-school', 'may-i', 'sounds-sh-ch-th', 'break-time'] },
    { name: 'Nhà của em', ids: ['my-room', 'where', 'whose-is-it', 'pets'] },
    { name: 'Giờ rảnh rỗi', ids: ['now', 'hobbies', 'outdoors', 'magic-e'] },
    { name: 'Ăn uống mua sắm', ids: ['dinner-time', 'at-the-cafe', 'numbers-to-100', 'shop'] }] },
  { id: 5, name: 'Ngày của em, nơi em sống', age: 'Lớp 4', icon: 'rocket', scene: 3, chapters: [
    { name: 'Một tuần của em', ids: ['clock-time', 'day', 'school-subjects', 'my-weekend'] },
    { name: 'Quanh thành phố', ids: ['where-i-live', 'town', 'getting-around', 'vowel-teams'] },
    { name: 'Mọi người', ids: ['countries', 'looks', 'jobs', 'rules'] },
    { name: 'Hôm qua hôm nay', ids: ['months-birthdays', 'seasons', 'was', 'past'] }] },
  { id: 6, name: 'Câu chuyện và dự định', age: 'Lớp 5', icon: 'glowing-star', scene: 3, chapters: [
    { name: 'Thói quen tốt', ids: ['how-often', 'how-well', 'health', 'staying-healthy'] },
    { name: 'Bạn bè, câu chuyện', ids: ['foreign-friends', 'school-trip', 'once-upon-a-time', 'word-stress'] },
    { name: 'Những nơi tuyệt vời', ids: ['compare', 'the-best', 'places-to-see', 'festivals'] },
    { name: 'Điều sắp tới', ids: ['tet-holiday', 'dream-jobs', 'helping-hands', 'plan'] }] },
];

export const PRIZES = [
  { icon: 'trophy', name: 'Cúp vàng' },
  { icon: 'crown', name: 'Vương miện' },
  { icon: 'gem-stone', name: 'Kim cương' },
  { icon: 'unicorn', name: 'Kì lân' },
];

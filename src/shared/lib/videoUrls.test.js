import { expect, test } from 'vitest';
import { resolveLessonVideoSource } from './videoUrls';

test('turns YouTube watch links into embed URLs', () => {
  expect(resolveLessonVideoSource('https://www.youtube.com/watch?v=abc123')).toEqual({
    type: 'embed',
    url: 'https://www.youtube.com/embed/abc123',
  });
});

test('keeps direct video files as native video sources', () => {
  expect(resolveLessonVideoSource('https://cdn.example.com/lesson.mp4')).toEqual({
    type: 'direct',
    url: 'https://cdn.example.com/lesson.mp4',
  });
});

test('turns Google Drive file links into preview embeds', () => {
  expect(resolveLessonVideoSource('https://drive.google.com/file/d/file-id/view?usp=sharing')).toEqual({
    type: 'embed',
    url: 'https://drive.google.com/file/d/file-id/preview',
  });
});

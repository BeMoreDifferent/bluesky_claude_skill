import { parseAtUri } from '../src/bluesky/BlueskyClient';

describe('parseAtUri', () => {
  test('parses a valid at:// URI', () => {
    expect(parseAtUri('at://did:plc:abc123/app.bsky.feed.post/3kxyz')).toEqual({
      repo: 'did:plc:abc123',
      collection: 'app.bsky.feed.post',
      rkey: '3kxyz'
    });
  });

  test('rejects non-at URI', () => {
    expect(() => parseAtUri('https://example.com/post')).toThrow('Expected at:// URI');
  });

  test('rejects malformed at:// URI', () => {
    expect(() => parseAtUri('at://did:plc:abc123/app.bsky.feed.post')).toThrow('Invalid at:// URI');
  });
});

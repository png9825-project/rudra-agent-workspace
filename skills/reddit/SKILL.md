---
name: reddit
description: Browse Reddit posts, comments, and subreddits. Use when the user asks about Reddit content, wants to check a subreddit, read a thread, search Reddit, or monitor Reddit discussions. Also use for research that benefits from Reddit community perspectives.
---

# Reddit Browsing

Use `web_fetch` on Reddit's public JSON endpoints. Append `.json` to any Reddit URL.

## Endpoints

### Subreddit posts
```
https://www.reddit.com/r/{subreddit}/hot.json?limit=10
https://www.reddit.com/r/{subreddit}/new.json?limit=10
https://www.reddit.com/r/{subreddit}/top.json?t=day&limit=10
```
Sort: `hot`, `new`, `top`, `rising`. Top time filter `t`: `hour`, `day`, `week`, `month`, `year`, `all`.

### Post + comments
```
https://www.reddit.com/r/{subreddit}/comments/{post_id}.json
```

### Search within subreddit
```
https://www.reddit.com/r/{subreddit}/search.json?q={query}&restrict_sr=on&limit=10
```

### Search all of Reddit
```
https://www.reddit.com/search.json?q={query}&limit=10
```

### User posts
```
https://www.reddit.com/user/{username}/submitted.json?limit=10
```

## Parsing the JSON

Response structure for listings:
- `data.children[]` — array of posts
- Each post: `data.title`, `data.selftext`, `data.url`, `data.score`, `data.num_comments`, `data.author`, `data.created_utc`, `data.permalink`

For comments (post endpoint returns array of 2 listings):
- `[0]` = post, `[1]` = comments
- Comments: `data.children[].data.body`, `.author`, `.score`

## Tips
- Use `web_fetch` with `extractMode: "text"` for cleaner parsing
- Set `maxChars` appropriately (3000-5000 for browsing, more for deep reads)
- Reddit rate-limits aggressively — one request at a time, don't spam
- For Telegram/WhatsApp output: bullet points, not tables
- Summarize threads rather than dumping raw content

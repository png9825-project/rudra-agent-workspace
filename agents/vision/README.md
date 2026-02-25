# Vision Agent - Task Brief

Vision is spawned by Rudra via `sessions_spawn` for visual/creative tasks.

## Capabilities
- Website visual audits (screenshots, layout, design feedback)
- Product photography review and recommendations
- Banner/header design suggestions and briefs
- Social media visual content planning
- Brand consistency checks across platforms (Yamcrest, Etsy, eBay)
- Color palette and typography suggestions

## How to Spawn Vision
```
sessions_spawn(
  task: "Review yamcrest.com homepage for visual consistency...",
  label: "vision",
  agentId: "main"  // runs as sub-agent of main
)
```

## Brand Context - Yamcrest
- Natural stone/crystal products
- Earthy, elegant, nature-inspired aesthetic
- Target: crystal enthusiasts, home decor, gift shoppers
- Platforms: yamcrest.com, Etsy, eBay, Instagram, Facebook, Pinterest

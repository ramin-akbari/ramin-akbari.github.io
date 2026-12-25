::: {.list}

<% for (const item of items) { %>

::: {.post-preview <%= metadataAttrs(item) %>}

<% if (item.image) { %>

```{=html}
<a class="artwork" href="<%- item.path %>" aria-label="<%- item.title %>">
  <picture>
    <% if (item["image-still"]) { %><source media="(prefers-reduced-motion: reduce)" srcset="<%- item['image-still'] %>"><% } %>
    <% if (item["image-animated"]) { %><source srcset="<%- item['image-animated'] %>" type="image/webp"><% } %>
    <img src="<%- item.image %>" alt="" decoding="async">
  </picture>
</a>
```

<% } %>

::: {.preview-body}

```{=html}
<p class="post-date"><%= item.date %><% if (item.duration) { %> · <%= item.duration %> read<% } %><% if (item.subtitle) { %> · <%= item.subtitle %><% } %></p>
<h2 class="listing-title no-anchor"><a href="<%- item.path %>"><%= item.title %></a></h2>
```

::: {.listing-description}
<%= item.description %>
:::

```{=html}
<div class="paper-links">
  <a href="<%- item.path %>">Read article <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
  <% for (const resource of item.paperlinks || []) { %>
    <a href="<%- resource.href %>"><%- resource.text %></a>
  <% } %>
</div>
```

:::

:::

<% } %>

:::

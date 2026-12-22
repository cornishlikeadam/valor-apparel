---
name: valor-site-map
description: Build or extend Valor’s interactive owner map of pages, clothing variants, films, archive looks and source folders. Use for dashboard graph navigation, relationship data, and drag behavior.
---

# Valor site map

Read the graph function in studio.js. Follow a record from content.js or looks.js to its rendered destination in rooms.js, app.js or backstage.js before adding a link. The catalog draft in Shop.V can differ from the disk file. Use the active values for display.

- Preserve stable IDs for each entity, especially product:color, film:id and look plus archive ID. Separate presentation names from identity. Use a group for each visible collection. Only connect records with an observable relationship. Avoid duplicate undirected edges and check missing endpoints.
- Keep the dressing order in sync with the cast in backstage.js. A fitting is a concept. Route it to backstage and retain the original photograph. Keep the bag editor for catalog merchandise.
- Render in world coordinates. Invert the pan and scale for hit testing. Retain home positions while dragging. Average neighboring displacements, damp velocity, and stop animating after release settles. Release pointer capture and cancel frames and observers when switching tabs.
- Keep a keyboard-accessible node picker and linked detail panel alongside the canvas. Escape owner-edited text. Never place customer details in the public graph.
- Verify node and unique edge counts against the active data. Exercise drag, pan, zoom, picker, neighbor navigation, and shop edits on a narrow viewport. Check that the map stays behind the owner gate and that a draft survives reload.

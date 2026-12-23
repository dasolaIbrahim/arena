---
name: refactoring-ui
description: Design rules distilled from the book "Refactoring UI" (read by a local model from the owner's copy, paraphrased). Use when designing, restyling or reviewing any interface or web page: hierarchy, spacing, typography, color, depth, images and finishing touches, each with how to apply it and a test.
---

# Refactoring UI: working rules

183 rules in 10 topics, paraphrased from the owner's copy of the book by qwen3:14b on 2026-12-02. Use them as judgment, then measure: contrast, spacing and sizes are checked on the render, not by eye.

## Process and starting a design

- **Start with a feature, not a layout.** Design the core functionality of a feature before deciding on the overall layout. Focusing on functionality first ensures that the layout is driven by user needs, not arbitrary design choices, leading to a more intuitive and effective interface.
  - Apply: Begin by sketching or building the essential elements of a feature, such as a search form or a button, without worrying about the surrounding layout or aesthetics.
  - Test: Can you describe the feature without mentioning the layout? If yes, you're on the right track.
- **Build the smallest useful version first.** Design and build the simplest version of a feature that delivers value. This reduces risk and allows for faster iteration and feedback.
  - Apply: Focus on the core functionality and leave extra features for later.
  - Test: Can you describe the feature in one sentence without mentioning extra features?
- **Work in short design cycles.** Design in short cycles, build the feature, and iterate based on real use. Building and testing early helps uncover real usability issues and reduces the risk of overdesigning.
  - Apply: Design a simple version of the feature, implement it, and refine based on feedback.
  - Test: Can you build a working version of the feature within a week?
- **Define systems for design elements.** Create systems for font sizes, weights, spacing, colors, and other design properties. Systems reduce repetitive decision-making and ensure consistency across the interface.
  - Apply: Use predefined scales for font sizes (e.g., 12px, 16px, 24px), spacing (e.g., 8px, 16px, 24px), and colors.
  - Test: Ensure all similar elements use the same predefined values from your system.
- **Limit your design choices to avoid decision fatigue.** Define a limited set of options for colors, fonts, sizes, and other design elements in advance. Having too many choices leads to indecision and inconsistent design, while a defined system ensures coherence and efficiency.
  - Apply: Create a palette with 8–10 colors, a type scale with 5–7 font sizes, and predefined spacing and shadow values.
  - Test: Check if you’re using the same predefined values consistently across the design.
- **Detail comes later.** Avoid making low-level design decisions like typography or shadows in the early stages of a project. Focusing on high-level structure and hierarchy first ensures that the design is functional and scalable, and that visual details are added only when the structure is solid.
  - Apply: Use grayscale or low-fidelity sketches to explore layout and hierarchy before adding color, fonts, or shadows.
  - Test: Does your early design look the same in black and white? If yes, you're focusing on the right things.
- **Choose a consistent personality for the interface.** Select a consistent tone and personality for your interface’s language. The language used in an interface shapes the user’s perception of the brand and affects usability and trust.
  - Apply: Use formal or casual language consistently across all text elements, avoiding mixed tones.
  - Test: Read through all text on the page and check if the tone feels uniform and aligned with the brand.
- **Avoid choice paralysis by defining systems.** Create predefined systems for colors, fonts, spacing, and icon sizes to avoid overthinking minor design decisions. Having a system in place reduces decision fatigue and ensures consistency across the design.
  - Apply: Define a color palette, type scale, spacing grid, and icon sizes before starting the design process.
  - Test: Are all design elements using predefined systems rather than arbitrary choices?
- **Use consistent icon sizes in systems.** Limit icon sizes to a predefined set of values like 16px, 24px, and 32px to maintain visual consistency and hierarchy. Using a limited set of sizes ensures that icons are easily distinguishable and maintain a clear visual hierarchy, improving usability and reducing cognitive load.
  - Apply: Define a system of icon sizes (e.g., 16px, 24px, 32px) and use them consistently across the interface.
  - Test: Check if all icons in the same context use the same size or follow the defined system.
- **Don’t design too much upfront.** Avoid designing every feature before building any of them. Designing all features upfront increases the risk of creating unusable or unimplementable designs.
  - Apply: Design and build one feature at a time, then move on to the next.
  - Test: Are you designing more than one feature before building any?

All 10 rules: [references/process-and-starting-a-design.md](references/process-and-starting-a-design.md).

## Hierarchy

- **De-emphasize to emphasize.** Reduce the visual weight of competing elements (e.g., using softer colors or lighter weights) to make the key element stand out more clearly. Reducing the weight of surrounding elements can create stronger contrast and make the main element more noticeable without adding more visual noise.
  - Apply: Use lighter colors or less bold weights for inactive navigation items to make the active item pop.
  - Test: Check if the active element is clearly more prominent than inactive ones.
- **Not all elements are equally important.** Use visual hierarchy to distinguish between primary, secondary, and tertiary elements. A clear hierarchy helps users focus on what matters most and improves readability and usability.
  - Apply: Use size, weight, color, and spacing to emphasize key elements and de-emphasize others.
  - Test: Check if the most important elements stand out and secondary elements are clearly less prominent.
- **Don’t rely solely on font size for hierarchy.** Use font weight, color, and spacing in addition to font size to establish hierarchy. Overusing font size can lead to inconsistent scaling and poor readability, while combining techniques creates a more balanced hierarchy.
  - Apply: Use bold font weights for headings, softer colors for subtext, and spacing to separate sections.
  - Test: Check if headings are bold and larger, and subtext is smaller and lighter in color.
- **Separate visual hierarchy from document hierarchy.** Style elements based on visual needs, not their semantic role. Section titles may be semantically important but visually should not dominate the content they introduce.
  - Apply: Use small font sizes for section titles if the content is the focus, even if they are marked as h1.
  - Test: Check if the section title is visually more prominent than the content it introduces.
- **Use grayscale to establish hierarchy.** Design in grayscale to focus on spacing, contrast, and size for visual hierarchy. Grayscale forces you to rely on structure and spacing rather than color, resulting in a clearer and more accessible interface.
  - Apply: Create your initial mockups in black and white, using only contrast and size to differentiate elements like buttons and headings.
  - Test: Does your design still make sense in black and white? If yes, your hierarchy is strong.
- **Prioritize visual hierarchy through emphasis.** Use size, weight, and spacing to emphasize key elements and de-emphasize secondary ones, creating a clear visual hierarchy. Visual hierarchy helps users quickly identify important information and navigate the interface more efficiently.
  - Apply: Make primary content larger and bolder, and use smaller, lighter fonts for secondary information.
  - Test: Scan the interface and check if the most important elements stand out immediately.

All 6 rules: [references/hierarchy.md](references/hierarchy.md).

## Layout and spacing

- **Use a spacing and sizing system.** Define a limited set of spacing and sizing values in advance to avoid arbitrary choices. A predefined system ensures consistency and speeds up the design process by reducing guesswork.
  - Apply: Start with a base value like 16px and build a scale using multiples and factors, ensuring adjacent values are at least 25% apart.
  - Test: Check if all spacing and sizing values in your design come from a predefined scale.
- **Use a consistent spacing scale.** Define and use a spacing scale with increments of at least 25% to ensure visual harmony and predictability. A consistent spacing scale reduces arbitrary decisions and creates a more organized and visually balanced design.
  - Apply: Start with a base value (e.g., 8px) and build a scale using multiples (e.g., 8px, 16px, 24px, 32px). Use these values for margins, padding, and gaps throughout the design.
  - Test: Check that all spacing values in your design match the defined scale and avoid using values that fall between scale increments.
- **Avoid unnecessary full-width layouts.** Design content areas to fit the necessary width, not the full screen width, to maintain clarity and focus. Narrower content areas can improve readability and usability, especially for forms and cards, without sacrificing visual appeal.
  - Apply: Use a maximum width of 600px to 800px for content areas, and center them on the page. Avoid stretching elements to fill the entire screen unless necessary.
  - Test: Ensure that content areas are not wider than needed and that the design remains functional and readable at smaller widths.
- **Use different background colors.** Use slightly different background colors for adjacent elements to create distinction. Color differences can be more effective than borders for separating elements and can reduce visual noise.
  - Apply: Use background colors that are similar but not identical, such as `#f9f9f9` and `#ffffff`.
  - Test: Check if adjacent elements have distinct background colors and if borders can be safely removed.
- **Ensure adequate spacing above section headings.** Add at least 1.5rem (24px) of vertical space above section headings to improve readability and visual hierarchy. Without enough space above headings, they can appear cramped and harder to read, reducing the clarity of the content structure.
  - Apply: Use a consistent margin-top of 1.5rem (24px) for all section headings, and ensure it's greater than the line height of the heading text.
  - Test: Verify that section headings are clearly separated from the content that follows.
- **Increase spacing for visual separation.** Increase the spacing between elements to create visual distinction without using borders or other UI elements. Extra spacing can help separate groups of elements and improve clarity by reducing visual clutter.
  - Apply: Add 8–12px of spacing between elements like buttons, lists, or panels to enhance visual separation.
  - Test: Ensure that the spacing makes the elements feel distinct and not crowded.
- **Start with excessive spacing and refine.** Begin with more spacing than needed, then gradually reduce it until the layout feels balanced. This approach helps avoid under-spaced designs and ensures the final layout is visually pleasing and intentional.
  - Apply: Start with 24px padding and reduce it in increments of 4px until it feels right.
  - Test: Check if the spacing feels natural and not overly spaced.
- **Avoid minimal whitespace; aim for more.** Use generous whitespace to create a visually balanced and appealing layout. Minimal whitespace may look functional, but generous spacing makes the design feel more intentional and refined.
  - Apply: Apply padding of 16px or more to sections and elements to ensure they are well-spaced.
  - Test: Ensure the layout feels balanced and not cramped.
- **Design for mobile first.** Start designing with a smaller canvas (e.g., 400px) to ensure the interface is focused and effective on mobile devices. Designing for smaller screens first ensures that the interface is functional and usable, and can be scaled up for larger screens later.
  - Apply: Use a canvas size of around 400px when designing mobile layouts. Expand the layout to larger screens while maintaining the core design principles.
  - Test: Verify that the design works well on a 400px canvas and that it scales up effectively without breaking the layout.
- **Use columns for balance in wider interfaces.** Break narrow content into columns within wider interfaces to improve visual balance and usability. Using columns helps maintain the focus of narrow content while making better use of available space in wider layouts.
  - Apply: Split content into two or more columns when the interface is wider than the content area. Ensure columns are aligned and spaced consistently.
  - Test: Check that columns are visually balanced and that the layout remains functional on both narrow and wide screens.
- **Avoid overusing grid systems.** Use a grid system as a guide, but don’t let it dictate every layout decision. Grids can simplify layout decisions, but overreliance on them can lead to rigid and inflexible designs.
  - Apply: Use a grid system (e.g., a 12-column grid) as a reference, but allow for flexibility in spacing and alignment where needed.
  - Test: Ensure that the layout is not overly constrained by the grid and that elements are placed in a way that feels natural and intuitive.
- **Use fixed widths for sidebars on responsive layouts.** Set a fixed width for sidebars to maintain consistent layout behavior across screen sizes. Fixed widths prevent sidebars from shrinking too much on small screens or expanding unnecessarily on large screens, improving usability and visual balance.
  - Apply: Assign a fixed width (e.g., 250px) to the sidebar using `width: 250px;` and ensure the main content area uses `flex-grow: 1;` or `width: calc(100% - 250px);` to adapt accordingly.
  - Test: Resize the browser window and check if the sidebar remains at a fixed width while the main content adjusts.

All 27 rules: [references/layout-and-spacing.md](references/layout-and-spacing.md).

## Typography

- **Use a modular type scale for font sizes.** Define a type scale using a modular ratio (like 1.618) to ensure consistency and visual harmony in font sizes. Using arbitrary font sizes leads to inconsistency and makes the design feel unprofessional. A modular scale ensures proportional and harmonious sizing across the interface.
  - Apply: Start with a base font size (e.g., 16px) and multiply by a ratio (e.g., 1.618) to generate a scale of font sizes for headings, body text, and other elements.
  - Test: Check that all text elements use font sizes from the defined scale and that the hierarchy is clear.
- **Add a subtle text shadow to improve readability on complex backgrounds.** Apply a subtle text shadow with a large blur radius to increase contrast without altering the background image too much. A text shadow can help text stand out on busy or complex backgrounds without needing to drastically reduce the image’s contrast.
  - Apply: Use `text-shadow: 0 0 50px hsla(0, 0%, 0%, 0.4);` for a soft, glowing effect that improves readability.
  - Test: Ensure the shadow doesn’t make the text look too blurred or distract from the content.
- **Enable hyphenation with justified text.** Always enable hyphenation when justifying text. Justified text can look uneven without hyphenation, which helps distribute spacing evenly across lines.
  - Apply: Use CSS `text-align: justify` and `hyphens: auto` for justified text.
  - Test: Check if text lines are evenly spaced and not bunched up at the end.
- **Avoid using labels when data is clear from context.** Present data without labels when the format or context makes the meaning clear, such as with email addresses or prices. Removing labels reduces visual clutter and allows for better emphasis on important information.
  - Apply: Use formats like “3 bedrooms” instead of “Bedrooms: 3” or “12 left in stock” instead of “In stock: 12”.
  - Test: Ensure the data is still clearly understood without labels.
- **Combine labels and values for clarity.** Merge labels and values into a single unit to improve readability and styling flexibility. Combining labels and values reduces visual clutter and allows for more effective styling, making the information easier to scan.
  - Apply: Instead of 'Bedrooms: 3', use '3 bedrooms'. This keeps the information concise and allows for consistent styling.
  - Test: Check if the label is redundant. If it is, merge it with the value.
- **De-emphasize labels to highlight data.** Make labels smaller, lighter, and less contrasting than the data they describe. Labels should support the data, not compete with it. De-emphasizing them helps the user focus on the important information.
  - Apply: Use a smaller font size (e.g., 12px), lighter font weight (e.g., 300), and lower contrast (e.g., #888) for labels compared to the data (e.g., 18px, bold, #000).
  - Test: Ensure the label is not as visually prominent as the data it describes.
- **Avoid using 'em' units for type scales.** Use 'rem' or 'px' units instead of 'em' when defining a type scale to ensure predictable and consistent sizing. Em units are relative to the parent font size, which can lead to unpredictable results, especially in nested elements.
  - Apply: Define all font sizes using 'rem' units (e.g., 1.5rem for headings) or fixed 'px' values (e.g., 24px) for better control and consistency.
  - Test: Ensure that nested elements do not unexpectedly scale based on parent font sizes.
- **Pick a neutral font for a professional look.** Use a neutral sans serif font like 'Freight Sans' for a clean and professional design. Neutral fonts help maintain a professional tone and allow other design elements to define the personality of the interface.
  - Apply: Select a sans serif font with minimal serifs and apply it consistently for headings and body text.
  - Test: Does the font feel neutral and professional without overpowering other design elements?
- **Choose fonts with multiple weights and styles.** Select fonts that offer at least five different weights (e.g., light, regular, bold) and include italic styles for greater design flexibility. Fonts with more weights and styles are typically more carefully designed and allow for better visual hierarchy and emphasis in the interface.
  - Apply: Use font directories like Google Fonts to filter for fonts with at least five weights and italic options. Examples include 'Acumin Pro' and 'Proxima Nova'.
  - Test: Check that the selected font has enough weight variation to support headings, body text, and emphasis elements.
- **Limit paragraph line length for readability.** Keep paragraph line lengths between 45 and 75 characters per line. Long lines of text can feel overwhelming and make reading more difficult, especially on smaller screens.
  - Apply: Use `em` units for paragraph widths (e.g., `20-35em`) to ensure proper line length across different font sizes.
  - Test: Read through a paragraph and see if your eyes naturally jump from one line to the next without confusion.
- **Adjust line-height based on paragraph width.** Use a taller line-height for wider paragraphs to improve readability and prevent eye fatigue. Wider paragraphs require more vertical space between lines to help the reader track from one line to the next without confusion.
  - Apply: For paragraphs 65–75 characters wide, use a line-height of 1.5 or higher (e.g., `line-height: 1.6;`).
  - Test: Read through the paragraph and see if the lines feel too tight or too spaced out.
- **Use subtle emphasis for links.** Style links with a slightly heavier font weight or a darker color instead of traditional blue and underline. Overusing traditional link styles can make the interface feel cluttered, especially when most elements are links.
  - Apply: Use `font-weight: 600` or `color: #333` for links in non-paragraph contexts.
  - Test: Ensure links are still clearly clickable without being visually overwhelming.

All 48 rules: [references/typography.md](references/typography.md).

## Color

- **Use subtle gradients for background interest.** Apply a subtle gradient to a background using two hues no more than 30° apart to add visual interest without overwhelming the content. Gradients can add depth and visual interest to a section, but should be used sparingly and with low contrast to maintain readability and focus on content.
  - Apply: Use CSS `background: linear-gradient(to right, #6a5acd, #4682b4);` on a panel or section. Ensure the gradient is not too intense and does not interfere with text legibility.
  - Test: Check if the gradient enhances the section without making text hard to read.
- **Define your shades up front.** Create a fixed set of color shades before starting your design to avoid inconsistencies. Using predefined shades ensures consistency and avoids the problem of having too many similar-looking colors.
  - Apply: Choose a base color, then define at least 5 shades per color, ideally up to 10. Use numbers like 100 (lightest), 500 (base), and 900 (darkest) to label them.
  - Test: Check if all shades of a color are clearly distinguishable and not visually similar.
- **Avoid grey text on colored backgrounds.** Do not use light grey text on colored backgrounds; instead, choose a color that matches the background’s hue but has lower saturation or lightness. Light grey on colored backgrounds reduces contrast and can make text hard to read or look faded.
  - Apply: Pick a color with the same hue as the background, and adjust saturation and lightness to reduce contrast without losing legibility.
  - Test: Ensure text is clearly visible and doesn’t look washed out or disabled.
- **Use HSL for color consistency.** Use HSL color format instead of hex or RGB for better control and consistency in color relationships. HSL allows for intuitive color adjustments based on hue, saturation, and lightness, making it easier to create harmonious color schemes.
  - Apply: Define your colors using `hsl(hue, saturation%, lightness%)` in your CSS, and use variations of the same hue with different saturation and lightness values for related elements.
  - Test: Ensure that colors with similar hues and saturation levels appear visually related in the design.
- **Create a comprehensive grey scale.** Define 8–10 shades of grey for UI elements to allow for subtle visual hierarchy and differentiation. A wide range of grey shades helps create depth and visual interest without relying on color, especially for backgrounds, text, and form elements.
  - Apply: Create a grey scale with 8–10 shades, from very dark to very light, and use them consistently across the interface for backgrounds, text, and UI components.
  - Test: Ensure that different UI elements (e.g., buttons, panels, text) are visually distinct using the grey scale.
- **Use semantic color states.** Assign specific colors to semantic states like red for destructive actions, yellow for warnings, and green for positive states. Semantic color states help users understand the meaning and intent behind UI elements, improving usability and clarity.
  - Apply: Define a color range for each semantic state (e.g., red for delete, green for success), and use consistent shades across the interface.
  - Test: Verify that users can quickly understand the meaning of UI elements based on their color cues.
- **Fill in the gaps between shades.** Create intermediate shades between your darkest and lightest colors to build a complete and usable color scale. Intermediate shades provide more flexibility and help maintain visual consistency across your design system.
  - Apply: Add 700, 600, 500, 400, 300, and 200 shades between your 900 (darkest) and 100 (lightest) base colors.
  - Test: Ensure that the transition between shades is smooth and that no two adjacent shades are too similar or too different.
- **Use perceived brightness to guide color choices.** Consider how different hues are perceived in terms of brightness, even when they have the same lightness and saturation values. Some colors (like yellow) appear brighter than others (like blue) even with the same HSL values, which affects how they are used in design.
  - Apply: When choosing colors for backgrounds or large UI elements, use yellow or magenta for brighter areas and blue or green for darker areas, even if they have the same lightness.
  - Test: Compare two colors with the same HSL values — the one that appears brighter should be used in areas where you want to draw attention.
- **Add saturation to greys for temperature control.** Saturate greys with blue for a cooler feel or with yellow/orange for a warmer feel to add nuance. True greys (S 0%) are neutral, but adding saturation can subtly shift their perceived temperature and make them more visually interesting.
  - Apply: For a cool grey, use H 240, S 10%, L 50%. For a warm grey, use H 30, S 10%, L 50%.
  - Test: Compare the neutral grey (S 0%) with the saturated versions — the saturated ones should feel more warm or cool depending on the hue used.
- **Increase saturation in lighter and darker shades.** Boost the saturation of lighter and darker shades to maintain vibrancy and prevent them from looking washed out. Lighter and darker colors in the HSL color space appear less saturated, so increasing saturation helps preserve their visual impact.
  - Apply: For a base color at 50% lightness, increase saturation to 80% or 90% for lighter (e.g., 90% lightness) and darker (e.g., 10% lightness) shades.
  - Test: Compare the base color with its lighter and darker variants — they should all feel equally vibrant and not muted.
- **Use High Contrast Ratios for Text.** Ensure normal text has a contrast ratio of at least 4.5:1 and large text has at least 3:1 by using dark text on light backgrounds or adjusting hues for better readability. High contrast improves readability and meets accessibility standards, making content more accessible to users with visual impairments.
  - Apply: Use tools like WebAIM’s Contrast Checker to verify ratios. For example, use #000000 on #FFFFFF for maximum contrast, or adjust hues like using cyan or magenta for colored text to increase contrast without going to white.
  - Test: Check contrast ratios using a contrast checker tool and ensure they meet WCAG AA or AAA standards.
- **Rotate Hue for Better Contrast Without Going to White.** To increase contrast without making text appear white, rotate the hue of the text color toward brighter colors like cyan, magenta, or yellow. This approach maintains a colorful design while improving readability and accessibility for all users.
  - Apply: For example, change a light blue text (#ADD8E6) to a more vibrant cyan (#00FFFF) to increase contrast with a dark background.
  - Test: Check the contrast ratio and ensure the text is still visually distinct from the background.

All 42 rules: [references/color.md](references/color.md).

## Depth and shadows

- **Use shadows to simulate light direction.** Apply a lighter top edge and a darker bottom edge to emulate a light source shining from above. This mimics natural lighting and helps create a sense of depth and realism in UI elements.
  - Apply: Use a top border or inset box shadow with a slight vertical offset for the lighter edge, and a small dark box shadow with a slight vertical offset for the darker edge. Keep blur radius low (1–2 pixels).
  - Test: Check if the top edge appears lighter and the bottom edge darker, creating a subtle 3D effect.
- **Use subtle shadows for depth without distraction.** Apply soft shadows with a small blur radius (e.g., 2px) and a slight offset (e.g., 0px 2px 4px rgba(0,0,0,0.1)) to create depth without overwhelming the design. Too much shadow can make the interface feel cluttered, while too little can make elements appear flat and unseparated.
  - Apply: Use a shadow like `box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);` for cards or buttons to add subtle depth.
  - Test: Ensure shadows are visible but not distracting and that elements feel separated without being too prominent.
- **Use border radius to shape personality.** Use a small border radius (e.g., 4px) for a neutral look and a larger radius (e.g., 16px) for a playful feel. The amount of border radius subtly influences the perceived tone of the design, with larger radii feeling more approachable and fun.
  - Apply: Apply small radii (4–8px) for professional interfaces and larger radii (16–24px) for more playful or modern designs.
  - Test: Does the border radius match the intended personality of the interface?
- **Create recessed wells with inset shadows.** Use a bottom inset shadow with a negative vertical offset to simulate a recessed well. This creates the illusion of depth by making the bottom edge appear slightly lighter and set back from the page.
  - Apply: Apply `box-shadow: inset 0 -2px 2px hsla(0, 0%, 0%, 0.1);` to the bottom edge of the well component.
  - Test: Ensure the well appears to be set back from the page surface and has a subtle highlight on the bottom edge.
- **Use shadows to position elements on the z-axis.** Assign shadows based on where you want the element to sit on the z-axis, not just for aesthetics. This approach ensures that shadows serve a functional purpose, helping to establish hierarchy and depth logically.
  - Apply: Use `box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);` for elements that should appear slightly above the background.
  - Test: Verify that the shadow matches the intended elevation and that the element feels positioned correctly in space.
- **Define a consistent shadow system.** Create a fixed set of 5 shadow styles for your design system to ensure consistency and speed up development. A consistent shadow system helps maintain visual harmony and makes it easier to apply elevation uniformly across the interface.
  - Apply: Define 5 shadow styles (e.g., small, medium, large, extra large, and modal) and use them consistently.
  - Test: Ensure all elements use the same shadow styles and that they match the defined system.
- **Change shadows on interaction for feedback.** Reduce the shadow size when a button is clicked to simulate a pressed state and provide visual feedback. This gives users a tactile response, making the interface feel more responsive and interactive.
  - Apply: Use `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);` for the 'on click' state of a button.
  - Test: Ensure the button appears to depress slightly when clicked, with a smaller shadow.
- **Use Two Shadows for Realistic Depth.** Apply two shadows to elements—one larger and diffuse, and one smaller and darker—to simulate realistic lighting effects. Using two shadows allows for more control over depth and realism, mimicking how light interacts with objects in the real world.
  - Apply: Use a larger shadow with a blur radius of 10px and a vertical offset of 5px, and a smaller, darker shadow with a blur radius of 2px and a vertical offset of 1px.
  - Test: Check if the shadows look layered and realistic, with the larger shadow appearing more diffuse and the smaller one more defined.
- **Adjust Shadow Intensity Based on Elevation.** Use more pronounced and darker shadows for lower elevations and more subtle, lighter shadows for higher elevations. This technique helps convey depth and hierarchy by making elements appear closer or further away based on shadow intensity.
  - Apply: For lower elevation, use a shadow with blur radius 10px and color #333. For higher elevation, use a blur radius of 2px and color #ccc.
  - Test: Ensure that the shadows change in intensity and color as the elevation of the element increases.
- **Use color to create depth.** Use lighter or darker colors than the background to simulate elevation or depression. Color can be used as a tool to imply depth even in flat designs, helping users perceive layers and spatial relationships.
  - Apply: Use a slightly lighter color for raised elements and a darker color for inset elements. Avoid using full shadows if maintaining a flat aesthetic.
  - Test: Check if elements appear to float or sink based on their color relative to the background.
- **Use Solid Shadows for Flat Depth.** Apply short, vertically offset shadows with no blur to elements in flat designs to create a subtle lift. This technique adds depth without breaking the flat design aesthetic, making elements appear slightly elevated.
  - Apply: Use a vertical offset of 2px, a blur radius of 0px, and a shadow color that matches the background slightly darker.
  - Test: Ensure the shadow is barely visible but still gives the element a slight lift from the background.
- **Use sharp shadows for realistic depth.** Use sharp, well-defined shadows rather than overly blurred ones to mimic real-world shadows. Real-world shadows have clear edges, and using them in design helps maintain clarity and focus.
  - Apply: Use a small blur radius (1–2 pixels) and avoid excessive softness.
  - Test: Ensure the shadow has clear edges and doesn’t look overly diffused.

All 24 rules: [references/depth-and-shadows.md](references/depth-and-shadows.md).

## Images

- **Use intended sizes for icons and images.** Design icons and images with their intended size in mind, and avoid scaling them up or down. Scaling images or icons beyond their intended size can lead to blurry, choppy, or overly chunky visuals, especially in small or large contexts.
  - Apply: Create icons and images at their target size (e.g., 16px for favicons, 128px for logos), and avoid scaling them in CSS.
  - Test: Check if icons or images look sharp and clean at their intended size on different screens.
- **Add Invisible Borders to Avoid Clashing Overlaps.** Use a thin, background-matching border on overlapping images to create a subtle gap and avoid visual clutter. This technique helps maintain a clean, layered look when images overlap without causing visual confusion.
  - Apply: Apply a 1px border with a color that matches the background (e.g., #FFFFFF for a white background) to each overlapping image.
  - Test: Ensure the images are visually separated but still appear to be in layers.
- **Crop user-uploaded images to a consistent shape.** Resize and crop user-uploaded images to a fixed aspect ratio to maintain layout consistency. User-uploaded images often have varying aspect ratios, which can disrupt the visual flow of a grid or layout.
  - Apply: Use CSS `background-size: cover` and a fixed container size (e.g., 300px by 200px) to ensure all images fit uniformly.
  - Test: Upload images of different aspect ratios and ensure they all fit within the same container without distortion.
- **Use high-quality photos.** Use professional or high-quality stock photos instead of low-quality or placeholder images. Poor-quality images can undermine the overall design, even if other elements are well-crafted.
  - Apply: Use free resources like Unsplash or purchase from professional stock photo sites. Avoid using smartphone photos as placeholders.
  - Test: Check if the image is sharp, well-lit, and visually appealing without distracting from the design.
- **Prevent background bleed with shadows or borders.** Use subtle inner box shadows or semi-transparent borders to prevent user-uploaded images from blending into the background. This maintains visual separation between the image and the background without clashing with the image’s colors.
  - Apply: Apply a subtle inner box shadow or a semi-transparent border to image containers.
  - Test: Upload an image with a background color similar to the page and check if it still stands out clearly.
- **Simplify UI screenshots for limited space.** Use simplified versions of UI screenshots with lines and minimal detail when space is limited. Simplified UI screenshots help communicate the overall layout without overwhelming the viewer with too much detail.
  - Apply: Replace small text with lines and remove unnecessary visual elements to create a clean, simplified version of the UI.
  - Test: Verify that the simplified version still clearly conveys the structure and layout of the original UI.
- **Combine related table columns for better hierarchy.** Combine related columns in tables to create a more visually appealing and hierarchical layout. Combining related data into a single column can reduce visual clutter and improve readability, especially when sorting is not needed.
  - Apply: Merge related data like 'Role' and 'Policy Type' into a single 'Policy' column. Rearrange columns to prioritize important data.
  - Test: Ensure the table is easier to read and visually more organized than the original version.

All 7 rules: [references/images.md](references/images.md).

## Finishing touches

- **Use subtle transitions for interactivity.** Apply subtle transitions (e.g., 200ms) to buttons and links to enhance interactivity without distraction. Transitions can improve user feedback and make the interface feel more responsive and polished.
  - Apply: Use CSS like `transition: all 200ms ease;` on interactive elements to create smooth hover and focus states.
  - Test: Do buttons and links feel responsive when interacted with? If yes, your transitions are effective.

All 1 rules: [references/finishing-touches.md](references/finishing-touches.md).

## Forms and components

- **Redesign dropdowns with sections and icons.** Break dropdown menus into sections with icons and text to improve usability and visual appeal. Traditional dropdowns can be dull; adding structure and visual elements makes them more engaging and informative.
  - Apply: Use multiple columns, icons, and descriptive text in dropdowns. For example, use 3 columns with icons and labels like 'Features', 'Pricing', and 'Company'.
  - Test: Check if the dropdown is more readable and visually engaging than a simple list of links.
- **Prioritize visual hierarchy over semantic importance for buttons.** Style primary actions with bold colors and larger sizes, while secondary and tertiary actions should be less prominent using outlines or link styles. Visual hierarchy helps users quickly identify the most important actions, even if they are not semantically the most critical.
  - Apply: Use a bold color like blue for primary buttons, outline styles for secondary, and link styles (underlined) for tertiary actions.
  - Test: Ensure the most important action is the most visually prominent.
- **Use consistent spacing between form groups.** Increase the vertical spacing between form groups to clearly separate them and improve readability. Ambiguous spacing between form labels and inputs can confuse users and lead to errors, especially when multiple fields are visually close together.
  - Apply: Add at least 1.5rem (24px) of vertical space between form groups, and ensure the spacing between label and input within a group is smaller than the spacing between groups.
  - Test: Check if the form groups feel visually distinct and easy to scan without effort.
- **Use confirmation steps for destructive actions.** Style destructive actions as secondary or tertiary buttons, and make them prominent only within a confirmation modal. This prevents accidental clicks and ensures destructive actions are only emphasized when the user is actively confirming the action.
  - Apply: Use a muted color for the button on the main page, and a red, bold button within the confirmation modal.
  - Test: Verify that the destructive action is only emphasized in the confirmation step.
- **Use a narrow form layout for better focus.** Use a narrow, single-column layout for forms to improve readability and usability, especially for forms with many fields. A narrow layout helps users focus on the form fields and reduces visual clutter, making the form easier to complete.
  - Apply: Use a maximum width of 400px to 600px for form layouts. Keep the form in a single column with clear labels and input fields.
  - Test: Ensure that the form is readable and usable on narrow screens and that the layout doesn’t become too cramped.
- **Use a separate column for supporting text in forms.** Place supporting text in a separate column from the form fields to improve balance and consistency. Separating supporting text from form fields improves readability and makes the form more visually balanced.
  - Apply: Use a two-column layout for forms, with supporting text on the left and form fields on the right. Ensure that the columns are aligned and spaced consistently.
  - Test: Check that the form is visually balanced and that the supporting text is clearly associated with the corresponding form fields.
- **Use progress indicators for multi-step processes.** Implement a progress indicator with visual cues to guide users through multi-step processes. Progress indicators help users understand their current position and what remains in a task, reducing confusion and improving user experience.
  - Apply: Use a horizontal line with step markers (e.g., circles) and highlight the current step with a different color or icon.
  - Test: Ensure that the progress indicator clearly shows the user’s current step and the steps remaining.
- **Position buttons outside of text inputs.** Place buttons outside of text input fields for better usability and visual clarity. Positioning buttons outside of input fields improves usability by making the form more intuitive and visually clean.
  - Apply: Place the button to the right of the input field with a margin of 8–12px to separate it clearly.
  - Test: Ensure the button is clearly separated from the input field and easy to use.

All 8 rules: [references/forms-and-components.md](references/forms-and-components.md).

## Other

- **Design engaging empty states with visuals and CTAs.** Create empty states with an illustration, clear text, and a prominent call-to-action button to guide users and reduce confusion. Empty states are common user experiences, and a well-designed one can help users understand what to do next and improve engagement.
  - Apply: Use an SVG or PNG illustration, a message like 'No contacts found', and a button with text like '+ Add contact'. Style the button with `background-color: #4CAF50; color: white;` for visibility.
  - Test: Ensure the empty state is visually engaging and clearly communicates the next action to the user.
- **Design for empty states.** Plan and design for empty states to ensure the UI remains helpful and visually consistent when no data is present. Empty states help guide users and maintain a polished appearance even when there is no content to display.
  - Apply: Create placeholder content or instructional messages for empty states, and style them to match the overall design.
  - Test: Check if the empty state is clear, helpful, and visually consistent with the rest of the interface.
- **Use icons and color to indicate action status.** Use icons and color changes to visually communicate the status of an action, such as success, failure, or cancellation. Visual cues like icons and color shifts help users quickly understand the outcome of an action without needing text.
  - Apply: Use a green checkmark icon with a green background for success, a red 'x' icon with a red background for failure, and a red 'x' icon with a red background for cancellation.
  - Test: Ensure that the icon and color combination clearly communicates the intended status at a glance.
- **Use High-Quality Photos to Enhance Design Appeal.** Always use well-lit, well-composed, and high-quality photographs in your designs. Poor-quality photos can detract from the overall design, even if all other elements are well-crafted.
  - Apply: If you're not a professional photographer, hire one or use stock images from reputable sources like Unsplash or Shutterstock.
  - Test: Ask others to review the design and see if the photos are visually appealing and not distracting.
- **Avoid scaling down screenshots.** Take screenshots at smaller screen sizes or use partial screenshots to avoid scaling down. Scaling down screenshots can make text and details too small to read, reducing usability.
  - Apply: Capture screenshots from tablet or mobile views, or crop to focus on key areas.
  - Test: Ensure text in screenshots is legible and not overly compressed.
- **Simplify screenshots for small spaces.** Use simplified versions of screenshots when displaying them in limited space. Simplified screenshots maintain clarity and focus without overwhelming the viewer with unnecessary detail.
  - Apply: Draw a simplified version of the UI with minimal text and detail, or use a partial screenshot.
  - Test: Compare the simplified screenshot with the original to ensure it still communicates the main idea.
- **Respect intended icon sizes.** Avoid scaling up small icons beyond their intended size, as they lose detail and appear chunky. Icons designed for small sizes may not look professional when enlarged, even if they are vector-based.
  - Apply: Use `background-color` on a larger container to simulate a larger icon without scaling the actual icon.
  - Test: Check if icons look proportionate and detailed at their intended size.
- **Think outside the box for components.** Rethink the traditional design of components to make them more engaging and functional. Breaking away from conventional designs can lead to more innovative and user-friendly interfaces.
  - Apply: Experiment with dropdowns, tables, and radio buttons by using cards, multiple columns, or icons.
  - Test: Look at a standard component and ask: Can I make it more interactive or visually interesting?
- **Use language to shape personality.** Use friendly, casual language for approachable interfaces and formal language for professional ones. The tone of the text in the interface significantly affects how users perceive the brand or product.
  - Apply: For a social app, use phrases like 'Join the fun!' or 'Let’s get started.' For a banking site, use 'Secure your account' or 'Verify your identity.'
  - Test: Does the language match the intended tone of the interface?
- **Choose a personality for the design.** Define the personality of the design to guide visual and language choices. A clear personality helps maintain consistency and aligns the design with the brand or product’s goals.
  - Apply: Decide on a tone (e.g., professional, playful) and use typography, color, and language to reflect it.
  - Test: Can you describe the personality of your design in one word?

All 10 rules: [references/other.md](references/other.md).

## Before you finish

| Check | Rule |
| --- | --- |
| Can you describe the feature without mentioning the layout? If yes, you're on the right track. | Start with a feature, not a layout |
| Can you describe the feature in one sentence without mentioning extra features? | Build the smallest useful version first |
| Can you build a working version of the feature within a week? | Work in short design cycles |
| Check if the active element is clearly more prominent than inactive ones. | De-emphasize to emphasize |
| Check if the most important elements stand out and secondary elements are clearly less prominent. | Not all elements are equally important |
| Check if headings are bold and larger, and subtext is smaller and lighter in color. | Don’t rely solely on font size for hierarchy |
| Check if all spacing and sizing values in your design come from a predefined scale. | Use a spacing and sizing system |
| Check that all spacing values in your design match the defined scale and avoid using values that fall between scale increments. | Use a consistent spacing scale |
| Ensure that content areas are not wider than needed and that the design remains functional and readable at smaller widths. | Avoid unnecessary full-width layouts |
| Check that all text elements use font sizes from the defined scale and that the hierarchy is clear. | Use a modular type scale for font sizes |
| Ensure the shadow doesn’t make the text look too blurred or distract from the content. | Add a subtle text shadow to improve readability on complex backgrounds |
| Check if text lines are evenly spaced and not bunched up at the end. | Enable hyphenation with justified text |
| Check if the gradient enhances the section without making text hard to read. | Use subtle gradients for background interest |
| Check if all shades of a color are clearly distinguishable and not visually similar. | Define your shades up front |
| Ensure text is clearly visible and doesn’t look washed out or disabled. | Avoid grey text on colored backgrounds |
| Check if the top edge appears lighter and the bottom edge darker, creating a subtle 3D effect. | Use shadows to simulate light direction |
| Ensure shadows are visible but not distracting and that elements feel separated without being too prominent. | Use subtle shadows for depth without distraction |
| Does the border radius match the intended personality of the interface? | Use border radius to shape personality |
| Check if icons or images look sharp and clean at their intended size on different screens. | Use intended sizes for icons and images |
| Ensure the images are visually separated but still appear to be in layers. | Add Invisible Borders to Avoid Clashing Overlaps |
| Upload images of different aspect ratios and ensure they all fit within the same container without distortion. | Crop user-uploaded images to a consistent shape |
| Do buttons and links feel responsive when interacted with? If yes, your transitions are effective. | Use subtle transitions for interactivity |
| Check if the dropdown is more readable and visually engaging than a simple list of links. | Redesign dropdowns with sections and icons |
| Ensure the most important action is the most visually prominent. | Prioritize visual hierarchy over semantic importance for buttons |
| Check if the form groups feel visually distinct and easy to scan without effort. | Use consistent spacing between form groups |
| Ensure the empty state is visually engaging and clearly communicates the next action to the user. | Design engaging empty states with visuals and CTAs |
| Check if the empty state is clear, helpful, and visually consistent with the rest of the interface. | Design for empty states |
| Ensure that the icon and color combination clearly communicates the intended status at a glance. | Use icons and color to indicate action status |

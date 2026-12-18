# Safe-Site AI — Annotation Guidelines (v1.0)

**Tool:** Roboflow (Object Detection — YOLOv8 export format)  
**Classes:** `person`, `helmet`, `vest`, `harness`

## 1. Class Definitions
* **`person`**: Full visible body of any worker or individual on site (head to toe, or visible portion if partially occluded).
* **`helmet`**: Safety hard hats worn on the head. **Do not** label regular baseball caps, hoods, beanies, or helmets lying on the ground/table.
* **`vest`**: High-visibility safety vests (fluorescent yellow/orange/green with reflective strips) worn on the torso. **Do not** label standard t-shirts or jackets without high-vis reflective strips.
* **`harness`**: Full-body fall-arrest safety harnesses (shoulder straps, chest strap, and leg loops/D-ring) worn over clothing.

## 2. Occlusion & Partial Visibility Rules
* **Minimum Visibility:** Label a `person` or PPE item if at least **30%** of it is visible. Skip heavily blurred background figures where PPE cannot be reliably distinguished.
* **Overlapping Workers:** Draw separate bounding boxes for each `person` even when they stand close together or overlap.
* **Nested Boxes:** Every `helmet`, `vest`, and `harness` must sit inside (or aligned with) its corresponding `person` box—do not skip the `person` box when labelling PPE.

## 3. Bounding Box Tightness Rules
* **Tight Fit:** Draw boxes snugly around the outer edges of the object with **0–3 pixels** of padding (avoid large empty background gaps).
* **Cut-off Objects:** If a worker is partially cut off at the edge of the frame, stop the box right at the image border without guessing outside the frame.

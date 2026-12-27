export interface Metadata {
  placeholder?: [number, number, number, number];
  content?: [number, number, number, number];
  stretchX?: [number, number][];
  stretchY?: [number, number][];
}

export interface Image {
  width?: number;
  height?: number;
}

/**
 * Validates metadata that is parsed from an SVG metadata
 *
 * @return {Error} if metadata is invalid
 */
export function validateMetadata(img?: unknown, metadata?: unknown) {
  if (!img || typeof img !== "object") {
    return new Error("image is invalid");
  }

  if (!metadata || typeof metadata !== "object") {
    return new Error("image has invalid metadata");
  }

  const { width, height } = img as { width?: unknown; height?: unknown };

  if (typeof width !== "number" || width <= 0) {
    return new Error("image has invalid width");
  }

  if (typeof height !== "number" || height <= 0) {
    return new Error("image has invalid height");
  }

  if ("content" in metadata) {
    const { content } = metadata;
    if (!Array.isArray(content) || content.length !== 4 ||
      typeof content[0] !== "number" || typeof content[1] !== "number" ||
      typeof content[2] !== "number" || typeof content[3] !== "number") {
      return new Error("image content area must be an array of 4 numbers");
    }

    if (content[0] >= content[2] || content[1] >= content[3]) {
      return new Error("image content area must be positive");
    }

    if (content[0] < 0 || content[2] > width ||
      content[1] < 0 || content[3] > height) {
      return new Error("image content area must be within image bounds");
    }
  }

  for (const key of ["stretchX", "stretchY"] as const) {
    if (key in metadata) {
      const stretches = (metadata as Record<typeof key, unknown>)[key];
      if (!Array.isArray(stretches)) {
        return new Error(`image ${key} zones must be an array`);
      }

      for (const zone of stretches) {
        if (!Array.isArray(zone) || zone.length !== 2 ||
          typeof zone[0] !== "number" || typeof zone[1] !== "number") {
          return new Error(`image ${key} zone must consist of two numbers`);
        }

        if (zone[0] >= zone[1]) {
          return new Error(`image ${key} zone may not be zero-size`);
        }

        if (zone[0] < 0 || zone[1] > width) {
          return new Error(`image ${key} zone must be within image bounds`);
        }
      }

      const zones = stretches as [number, number][];
      for (let i = 1; i < zones.length; i++) {
        // Make sure that the previous stretch's end coordinate is
        // smaller than this stretch's begin coordinate. Expects that
        // stretch zones are sorted ascending by their first coordinate.
        if (zones[i][0] <= zones[i - 1][1]) {
          return new Error(`image ${key} zones may not overlap`);
        }
      }
    }
  }

  return null;
}

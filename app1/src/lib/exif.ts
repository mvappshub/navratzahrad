/**
 * EXIF Metadata Extraction Utility
 * References: research/04_problems/P04_PHOTO_DOCUMENTATION.md (lines 249-279)
 */

import ExifReader from 'exifreader';

export interface PhotoMetadata {
  takenAt?: Date;
  gpsLatitude?: number;
  gpsLongitude?: number;
  cameraMake?: string;
  cameraModel?: string;
}

/**
 * Extract EXIF metadata from image file
 * @param file - Image file to extract EXIF from
 * @returns PhotoMetadata object with extracted data (fields may be undefined)
 */
export async function extractExifData(file: File): Promise<PhotoMetadata> {
  try {
    const tags = await ExifReader.load(file);

    const metadata: PhotoMetadata = {};

    // Extract DateTime (prefer DateTimeOriginal, fallback to DateTime)
    const dateTimeOriginal = tags['DateTimeOriginal']?.description;
    const dateTime = tags['DateTime']?.description;
    const dateString = dateTimeOriginal || dateTime;

    if (dateString) {
      // EXIF DateTime format: "YYYY:MM:DD HH:MM:SS"
      // Convert to JavaScript Date
      const [datePart, timePart] = dateString.split(' ');
      if (datePart && timePart) {
        const [year, month, day] = datePart.split(':').map(Number);
        const [hour, minute, second] = timePart.split(':').map(Number);
        metadata.takenAt = new Date(year, month - 1, day, hour, minute, second);
      }
    }

    // Extract GPS coordinates
    // ExifReader provides decimal coordinates in .description field for most EXIF data
    const gpsLat = tags['GPSLatitude'];
    const gpsLon = tags['GPSLongitude'];

    if (gpsLat && gpsLon) {
      // Primary approach: use description field (already in decimal degrees)
      if (typeof gpsLat.description === 'number' && !isNaN(gpsLat.description)) {
        metadata.gpsLatitude = gpsLat.description;
      }

      if (typeof gpsLon.description === 'number' && !isNaN(gpsLon.description)) {
        metadata.gpsLongitude = gpsLon.description;
      }

      // Fallback: convert from DMS if value contains rational objects
      // Only attempt if description didn't provide a valid number
      if (metadata.gpsLatitude === undefined && gpsLat.value) {
        try {
          const latValue = Array.isArray(gpsLat.value) ? gpsLat.value : [gpsLat.value];
          if (latValue.length === 3) {
            // Convert rational objects to numbers if needed
            const degrees = typeof latValue[0] === 'number' ? latValue[0] : Number(latValue[0]);
            const minutes = typeof latValue[1] === 'number' ? latValue[1] : Number(latValue[1]);
            const seconds = typeof latValue[2] === 'number' ? latValue[2] : Number(latValue[2]);

            const result = degrees + minutes / 60 + seconds / 3600;
            if (!isNaN(result)) {
              metadata.gpsLatitude = result;
            }
          }
        } catch {
          // Ignore conversion errors, leave gpsLatitude undefined
        }
      }

      if (metadata.gpsLongitude === undefined && gpsLon.value) {
        try {
          const lonValue = Array.isArray(gpsLon.value) ? gpsLon.value : [gpsLon.value];
          if (lonValue.length === 3) {
            const degrees = typeof lonValue[0] === 'number' ? lonValue[0] : Number(lonValue[0]);
            const minutes = typeof lonValue[1] === 'number' ? lonValue[1] : Number(lonValue[1]);
            const seconds = typeof lonValue[2] === 'number' ? lonValue[2] : Number(lonValue[2]);

            const result = degrees + minutes / 60 + seconds / 3600;
            if (!isNaN(result)) {
              metadata.gpsLongitude = result;
            }
          }
        } catch {
          // Ignore conversion errors, leave gpsLongitude undefined
        }
      }

      // Handle GPS reference directions (N/S for latitude, E/W for longitude)
      // Only apply if we have valid coordinates
      if (metadata.gpsLatitude !== undefined) {
        const gpsLatRef = tags['GPSLatitudeRef']?.value?.[0];
        if (gpsLatRef === 'S') {
          metadata.gpsLatitude *= -1;
        }
      }

      if (metadata.gpsLongitude !== undefined) {
        const gpsLonRef = tags['GPSLongitudeRef']?.value?.[0];
        if (gpsLonRef === 'W') {
          metadata.gpsLongitude *= -1;
        }
      }
    }

    // Extract camera make and model
    if (tags['Make']?.description) {
      metadata.cameraMake = tags['Make'].description;
    }

    if (tags['Model']?.description) {
      metadata.cameraModel = tags['Model'].description;
    }

    return metadata;
  } catch (error) {
    // Graceful degradation: log warning but don't throw
    // Files without EXIF (e.g., screenshots) will return empty metadata
    console.warn('Failed to extract EXIF data from file:', file.name, error);
    return {};
  }
}

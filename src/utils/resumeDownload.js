/**
 * Utilities for handling resume PDF downloads across Cloudinary, Firebase, and local static assets.
 */

/**
 * Transforms a Cloudinary delivery URL to force an attachment download with a specified filename.
 * Uses Cloudinary's documented `fl_attachment:<filename>` delivery option.
 *
 * Rules:
 * - Preserves the entire original URL structure, resource type, version, public ID, and query parameters.
 * - For `image` resources (where PDFs can be uploaded under image type):
 *   Ensures the delivered resource has a .pdf extension if it does not already have one.
 * - For `raw` resources:
 *   Preserves the raw resource path and original PDF extension untouched.
 * - If `fl_attachment` is already in the URL, updates its target filename.
 *
 * @param {string} url - Original Cloudinary URL
 * @param {string} targetFilename - Desired download filename (without extension)
 * @returns {string} - Transformed Cloudinary URL with fl_attachment
 */
export function formatCloudinaryDownloadUrl(url, targetFilename = 'Shakti_Singh_Resume') {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com')) {
    return url;
  }

  // If already has fl_attachment, update it to the target filename
  if (/fl_attachment(?::[^,/]+)?/.test(url)) {
    return url.replace(/fl_attachment(?::[^,/]+)?/, `fl_attachment:${targetFilename}`);
  }

  // Locate the '/upload/' segment
  const uploadToken = '/upload/';
  const uploadIndex = url.indexOf(uploadToken);
  if (uploadIndex === -1) {
    return url;
  }

  const prefix = url.slice(0, uploadIndex + uploadToken.length);
  const rest = url.slice(uploadIndex + uploadToken.length);

  // Check resource type
  const isImageResource = url.includes('/image/upload/');

  let finalRest = rest;
  // For image resources, Cloudinary requires .pdf extension to deliver as PDF format
  if (isImageResource) {
    const [pathPart, queryPart] = finalRest.split('?');
    if (!pathPart.toLowerCase().endsWith('.pdf')) {
      finalRest = `${pathPart}.pdf${queryPart ? `?${queryPart}` : ''}`;
    }
  }

  // Insert fl_attachment:<targetFilename>/ directly after /upload/
  return `${prefix}fl_attachment:${targetFilename}/${finalRest}`;
}

/**
 * Triggers a direct browser download of a given URL or Data URI using an attached anchor element.
 *
 * @param {string} href - URL or Data URI
 * @param {string} filename - Target download filename with extension
 */
export function triggerDirectDownload(href, filename = 'Shakti_Singh_Resume.pdf') {
  const link = document.createElement('a');
  link.href = href;
  link.setAttribute('download', filename);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
  }, 500);
}

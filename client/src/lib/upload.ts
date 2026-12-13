import api from '@/lib/axios';

const ALLOWED_IMAGE_TYPES = new Set([
    'image/png',
    'image/jpeg',
    'image/webp',
]);

/**
 * Keep the encoded payload under the server's 2MB JSON body and its 2,000,000
 * character base64 ceiling. 1.4MB binary encodes to ~1.87MB of base64.
 */
export const MAX_IMAGE_BYTES = 1_400_000;

function validateImageFile(file: File): void {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error(
            `Invalid file type: ${file.type || 'unknown'}. ` +
            `Only PNG, JPEG, and WebP images are allowed.`
        );
    }

    if (file.size > MAX_IMAGE_BYTES) {
        throw new Error('Image must be 1.5MB or smaller.');
    }
}

const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file'));
    reader.readAsDataURL(file);
});

const postUpload = async (endpoint: string, payload: Record<string, string>) => {
    const response = await api.post(endpoint, payload);

    const secureUrl = String(response.data?.data?.secureUrl || '');
    if (!secureUrl) {
        throw new Error('Upload succeeded but secure URL was not returned');
    }

    return secureUrl;
};

export const uploadImageToCloudinary = async (file: File, folder: 'profile-pics' | 'question-images') => {
    validateImageFile(file);
    const fileDataUrl = await readFileAsDataUrl(file);

    return postUpload('/uploads/image', { fileDataUrl, folder });
};

/**
 * Upload a profile picture before the account exists.
 *
 * `/uploads/image` requires a `public.users` row, which is only created when
 * the Complete Profile form is submitted — so a new Google user uploading from
 * that page would get a 403. This endpoint needs only a valid session and
 * always writes to the profile-pics folder.
 */
export const uploadProfilePictureBeforeRegistration = async (file: File) => {
    validateImageFile(file);
    const fileDataUrl = await readFileAsDataUrl(file);

    return postUpload('/uploads/public-profile-image', { fileDataUrl });
};
